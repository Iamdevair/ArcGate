import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import {
  ARCGATE_TREASURY_ADDRESS,
  ARCGATE_VAULT_ADDRESS,
  ARC_TESTNET_CHAIN_ID,
} from "@arcgate/shared";
import { createApiRoutes } from "./routes/api.js";
import { createDemoOriginRoutes } from "./routes/demo-origin.js";
import { createProxyRoutes } from "./routes/proxy.js";
import { ArcVaultSettler } from "./services/settler.js";
import { ArcGateStore, deriveEndpointId } from "./services/store.js";

export interface AppOptions {
  store?: ArcGateStore;
  settler?: ArcVaultSettler;
  jwtSecret?: string;
  fetchImpl?: typeof fetch;
  seedDemoEndpoint?: boolean;
  gatewayOrigin?: string;
}

export function createApp(opts: AppOptions = {}) {
  const app = new Hono();
  const store = opts.store ?? new ArcGateStore();
  const settler = opts.settler ?? new ArcVaultSettler();
  const jwtSecret =
    opts.jwtSecret ??
    process.env.ARCGATE_JWT_SECRET ??
    "dev-arcgate-jwt-secret-change-me";

  app.use("*", cors());

  app.get("/health", (c) =>
    c.json({
      service: "arcgate-gateway",
      status: "ok",
      chainId: ARC_TESTNET_CHAIN_ID,
      vaultAddress: ARCGATE_VAULT_ADDRESS,
    })
  );

  // Built-in demo protected regional FX origin (plus unprotected & 500 test routes)
  app.route("/mock-origin", createDemoOriginRoutes());

  // Internal fetch helper that routes self-targeted `/mock-origin` requests in-process when desired
  const fetchImpl = opts.fetchImpl;

  // Management API (Preflight, Endpoints, Sessions, Receipts)
  app.route("/api", createApiRoutes({ store, jwtSecret, fetchImpl }));

  // Edge Proxy Mode (/p/:slug)
  app.route("/p", createProxyRoutes({ store, settler, jwtSecret, fetchImpl }));

  if (opts.seedDemoEndpoint) {
    const base = opts.gatewayOrigin ?? `http://localhost:${process.env.GATEWAY_PORT ?? 4020}`;
    store.upsertEndpoint({
      slug: "ngn-fx-rates",
      endpointId: deriveEndpointId("ngn-fx-rates"),
      name: "Africa Parallel FX & P2P Liquidity",
      description:
        "Real-time official vs. parallel P2P USDC liquidity quotes for NGN, KES, GHS, and ZAR corridors.",
      creator: ARCGATE_TREASURY_ADDRESS,
      originUrl: `${base}/mock-origin/fx-rates`,
      method: "GET",
      originSecret:
        process.env.DEMO_ORIGIN_SECRET ?? "arcgate-demo-origin-lock-secret",
      pricePerCallUsdc: "10000", // $0.01 USDC
      active: true,
      mode: "edge_proxy",
      preflight: {
        status: "passed",
        httpStatus: 401,
        checkedUrl: `${base}/mock-origin/fx-rates`,
        method: "GET",
        reason: "Origin rejected unauthenticated GET probe with HTTP 401. Origin-Lock verified.",
        checkedAt: new Date().toISOString(),
      },
      createdAt: new Date().toISOString(),
      inputSchema: {
        type: "object",
        properties: {
          pair: {
            type: "string",
            enum: ["USDC-NGN", "USDC-KES", "USDC-GHS", "USDC-ZAR"],
            description: "Stablecoin-to-local fiat corridor pair",
          },
        },
      },
    });
  }

  return app;
}

const isDirectRun =
  process.argv[1] !== undefined &&
  (process.argv[1].endsWith("index.ts") || process.argv[1].endsWith("index.js"));

if (isDirectRun) {
  const port = Number(process.env.GATEWAY_PORT ?? 4020);
  const app = createApp({
    seedDemoEndpoint: true,
    gatewayOrigin: `http://localhost:${port}`,
  });
  serve({ fetch: app.fetch, port }, (info) => {
    console.log(`ArcGate Gateway listening on http://localhost:${info.port}`);
  });
}
