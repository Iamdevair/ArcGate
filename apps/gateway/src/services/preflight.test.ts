import { describe, expect, it } from "vitest";
import { createApp } from "../index.js";
import { runOriginLockPreflight } from "./preflight.js";

describe("Origin-Lock Preflight Validator", () => {
  it("BLOCKS activation when origin returns 200 OK without x-arcgate-secret", async () => {
    const res = await runOriginLockPreflight({
      originUrl: "https://api.example.com/v1/fx",
      method: "GET",
      fetchImpl: async () => new Response('{"ok":true}', { status: 200 }),
    });
    expect(res.status).toBe("blocked");
    expect(res.httpStatus).toBe(200);
  });

  it("PASSES when origin returns 401 Unauthorized without x-arcgate-secret", async () => {
    const res = await runOriginLockPreflight({
      originUrl: "https://api.example.com/v1/fx",
      method: "POST",
      fetchImpl: async (_url, init) => {
        expect(init?.method).toBe("POST");
        return new Response('{"error":"unauthorized"}', { status: 401 });
      },
    });
    expect(res.status).toBe("passed");
    expect(res.httpStatus).toBe(401);
  });

  it("PASSES when origin returns 403 Forbidden without x-arcgate-secret", async () => {
    const res = await runOriginLockPreflight({
      originUrl: "https://api.example.com/v1/fx",
      method: "GET",
      fetchImpl: async () => new Response("Forbidden", { status: 403 }),
    });
    expect(res.status).toBe("passed");
    expect(res.httpStatus).toBe(403);
  });

  it("WARNS when origin returns 500 or 404", async () => {
    const res500 = await runOriginLockPreflight({
      originUrl: "https://api.example.com/v1/fx",
      method: "GET",
      fetchImpl: async () => new Response("Server Error", { status: 500 }),
    });
    expect(res500.status).toBe("warning");
    expect(res500.httpStatus).toBe(500);
  });

  it("integrates with live demo origin routes (blocks unprotected, passes locked FX origin)", async () => {
    const app = createApp();
    const localFetch: typeof fetch = async (input, init) => {
      const url = typeof input === "string" ? input : input.toString();
      const parsed = new URL(url);
      return app.request(parsed.pathname + parsed.search, init);
    };

    const blocked = await runOriginLockPreflight({
      originUrl: "http://localhost:4020/mock-origin/unprotected",
      method: "GET",
      fetchImpl: localFetch,
    });
    expect(blocked.status).toBe("blocked");

    const passed = await runOriginLockPreflight({
      originUrl: "http://localhost:4020/mock-origin/fx-rates",
      method: "GET",
      fetchImpl: localFetch,
    });
    expect(passed.status).toBe("passed");
    expect(passed.httpStatus).toBe(401);

    // Calling with the valid secret returns 200 with NGN FX corridor quote
    const authed = await app.request("/mock-origin/fx-rates?pair=USDC-NGN", {
      headers: { "x-arcgate-secret": "arcgate-demo-origin-lock-secret" },
    });
    expect(authed.status).toBe(200);
    const data = (await authed.json()) as {
      pair: string;
      parallelP2pBid: number;
      parallelP2pAsk: number;
    };
    expect(data.pair).toBe("USDC-NGN");
    expect(data.parallelP2pAsk).toBeGreaterThan(data.parallelP2pBid);
  });
});
