import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import {
  ARCGATE_VAULT_ADDRESS,
  ARC_TESTNET_CHAIN_ID,
  type HttpMethod,
} from "@arcgate/shared";
import { createDemoOriginRoutes } from "./routes/demo-origin.js";
import { runOriginLockPreflight } from "./services/preflight.js";

export function createApp() {
  const app = new Hono();

  app.use("*", cors());

  app.get("/health", (c) =>
    c.json({
      service: "arcgate-gateway",
      status: "ok",
      chainId: ARC_TESTNET_CHAIN_ID,
      vaultAddress: ARCGATE_VAULT_ADDRESS,
    })
  );

  // Standalone Origin-Lock preflight check endpoint for Creator UI
  app.post("/api/preflight", async (c) => {
    const body = (await c.req.json()) as {
      originUrl?: string;
      method?: HttpMethod;
    };
    if (!body.originUrl) {
      return c.json({ error: "originUrl is required" }, 400);
    }
    const result = await runOriginLockPreflight({
      originUrl: body.originUrl,
      method: body.method ?? "GET",
    });
    return c.json(result, 200);
  });

  // Built-in demo protected regional FX origin (plus unprotected & 500 test routes)
  app.route("/mock-origin", createDemoOriginRoutes());

  return app;
}

const isDirectRun =
  process.argv[1] !== undefined &&
  (process.argv[1].endsWith("index.ts") || process.argv[1].endsWith("index.js"));

if (isDirectRun) {
  const port = Number(process.env.GATEWAY_PORT ?? 4020);
  const app = createApp();
  serve({ fetch: app.fetch, port }, (info) => {
    console.log(`ArcGate Gateway listening on http://localhost:${info.port}`);
  });
}
