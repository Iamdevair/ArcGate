import { randomBytes } from "node:crypto";
import { Hono } from "hono";
import {
  signArcGateJwt,
  type EndpointRecord,
  type HttpMethod,
  type SessionMandate,
} from "@arcgate/shared";
import { runOriginLockPreflight } from "../services/preflight.js";
import { deriveEndpointId, type ArcGateStore } from "../services/store.js";

export function createApiRoutes(opts: {
  store: ArcGateStore;
  jwtSecret: string;
  fetchImpl?: typeof fetch;
}) {
  const router = new Hono();

  router.post("/preflight", async (c) => {
    const body = (await c.req.json()) as {
      originUrl?: string;
      method?: HttpMethod;
      originAuthHeader?: string;
      originSecret?: string;
    };
    if (!body.originUrl) {
      return c.json({ error: "originUrl is required" }, 400);
    }
    const result = await runOriginLockPreflight({
      originUrl: body.originUrl,
      method: body.method ?? "GET",
      authHeader: body.originAuthHeader,
      authSecret: body.originSecret,
      fetchImpl: opts.fetchImpl,
    });
    return c.json(result, 200);
  });

  router.get("/endpoints", (c) => {
    const creator = c.req.query("creator");
    const excludeDemo = c.req.query("excludeDemo") === "true";
    const demoOnly = c.req.query("demoOnly") === "true";
    const list = opts.store
      .listEndpoints({ creator, excludeDemo, demoOnly })
      .map(({ originSecret: _s, ...pub }) => pub);
    return c.json({ endpoints: list });
  });

  router.post("/endpoints", async (c) => {
    const body = (await c.req.json()) as {
      slug?: string;
      name?: string;
      description?: string;
      creator?: `0x${string}`;
      originUrl?: string;
      method?: HttpMethod;
      originAuthHeader?: string;
      originSecret?: string;
      keyInUrl?: boolean;
      sampleInput?: string;
      pricePerCallUsdc?: string;
      mode?: "edge_proxy" | "direct";
      inputSchema?: Record<string, unknown>;
    };

    if (!body.slug || !body.originUrl || !body.creator || !body.pricePerCallUsdc) {
      return c.json(
        { error: "slug, originUrl, creator, and pricePerCallUsdc are required" },
        400
      );
    }

    const method = body.method ?? "GET";
    const isBuiltInDemoOrigin = body.originUrl.includes("/mock-origin/");
    const authHeader = body.originAuthHeader?.trim() || "x-arcgate-secret";
    const resolvedSecret =
      body.originSecret?.trim() ||
      (isBuiltInDemoOrigin
        ? process.env.DEMO_ORIGIN_SECRET ?? "arcgate-demo-origin-lock-secret"
        : `ag_sec_${randomBytes(18).toString("hex")}`);

    const preflight = await runOriginLockPreflight({
      originUrl: body.originUrl,
      method,
      authHeader,
      authSecret: body.originSecret?.trim() || (isBuiltInDemoOrigin ? resolvedSecret : undefined),
      keyInUrl: Boolean(body.keyInUrl),
      sampleInput: body.sampleInput?.trim() || undefined,
      fetchImpl: opts.fetchImpl,
    });

    // Strict gate: NEVER create/show an ArcGate link unless verification passes!
    if (preflight.status !== "passed") {
      return c.json(
        {
          error: preflight.reason,
          preflight,
        },
        422
      );
    }

    const record: EndpointRecord = {
      slug: body.slug,
      endpointId: deriveEndpointId(body.slug),
      name: body.name ?? body.slug,
      description: body.description ?? `Pay-per-call endpoint ${body.slug}`,
      creator: body.creator,
      originUrl: body.originUrl,
      method,
      originAuthHeader: authHeader,
      originSecret: resolvedSecret,
      keyInUrl: Boolean(body.keyInUrl),
      sampleInput: body.sampleInput?.trim() || undefined,
      pricePerCallUsdc: body.pricePerCallUsdc,
      active: true,
      isDemo: false,
      mode: body.mode ?? "edge_proxy",
      preflight,
      createdAt: new Date().toISOString(),
      inputSchema: body.inputSchema,
    };

    opts.store.upsertEndpoint(record);
    const { originSecret: _hidden, ...pub } = record;
    return c.json(
      {
        endpoint: pub,
        preflight,
        generatedSecret:
          body.keyInUrl || body.originSecret?.trim() ? undefined : resolvedSecret,
      },
      201
    );
  });

  router.get("/sessions", (c) => {
    const buyer = c.req.query("buyer");
    return c.json({ sessions: opts.store.listSessions({ buyer }) });
  });

  router.post("/sessions", async (c) => {
    const body = (await c.req.json()) as {
      sessionId?: `0x${string}`;
      endpointSlug?: string;
      buyer?: `0x${string}`;
      maxSpendUsdc?: string;
      ttlSeconds?: number;
      expiresAt?: number;
      onChainTxHash?: `0x${string}`;
    };

    if (!body.endpointSlug || !body.buyer || !body.maxSpendUsdc) {
      return c.json(
        { error: "endpointSlug, buyer, and maxSpendUsdc are required" },
        400
      );
    }

    const endpoint = opts.store.getEndpoint(body.endpointSlug);
    if (!endpoint) {
      return c.json({ error: `Endpoint '${body.endpointSlug}' not found` }, 404);
    }

    const nowSec = Math.floor(Date.now() / 1000);
    const expiresAt = body.expiresAt ?? nowSec + (body.ttlSeconds ?? 86_400);
    const sessionId =
      body.sessionId ?? (`0x${randomBytes(32).toString("hex")}` as `0x${string}`);

    const subKey = await signArcGateJwt(
      {
        iss: "arcgate",
        sub: body.buyer,
        sid: sessionId,
        eid: endpoint.endpointId,
        slug: endpoint.slug,
        max: body.maxSpendUsdc,
        iat: nowSec,
        exp: expiresAt,
      },
      opts.jwtSecret
    );

    const mandate: SessionMandate = {
      sessionId,
      endpointSlug: endpoint.slug,
      endpointId: endpoint.endpointId,
      buyer: body.buyer,
      maxSpendUsdc: body.maxSpendUsdc,
      spentUsdc: "0",
      callsCount: 0,
      expiresAt,
      closed: false,
      subKey,
      onChainTxHash: body.onChainTxHash,
      createdAt: new Date().toISOString(),
    };

    opts.store.upsertSession(mandate);
    return c.json({ session: mandate }, 201);
  });

  router.post("/sessions/:sessionId/refund", (c) => {
    const sessionId = c.req.param("sessionId");
    const { session, unspentUsdc } = opts.store.closeSession(sessionId);
    if (!session) {
      return c.json({ error: "Session not found" }, 404);
    }
    return c.json({
      session,
      refundedUsdc: unspentUsdc.toString(),
    });
  });

  router.get("/receipts", (c) => {
    const sessionId = c.req.query("sessionId");
    const buyer = c.req.query("buyer");
    return c.json({ receipts: opts.store.listReceipts({ sessionId, buyer }) });
  });

  return router;
}
