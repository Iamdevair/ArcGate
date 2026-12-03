import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { ARCGATE_VAULT_ADDRESS, ARC_TESTNET_CHAIN_ID } from "@arcgate/shared";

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
