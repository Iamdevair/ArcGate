# ArcGate Developer Documentation

**Turn any API or private data endpoint into a pay-per-call USDC link and MCP tool in under 2 minutes — with zero subscriptions, zero lock-in, and sub-second settlement on Circle’s Arc blockchain.**

- **Live App:** https://arcsgate.vercel.app
- **Live Gateway:** https://arcgate-gateway.onrender.com
- **MCP Discovery:** https://arcgate-gateway.onrender.com/.well-known/mcp.json
- **`ArcGateVault.sol` (Arc Testnet · Chain `5042002`):** [`0xbfb61cf89c1d1c707d8bd565997b3c1ab2d881fc`](https://explorer.testnet.arc.io/address/0xbfb61cf89c1d1c707d8bd565997b3c1ab2d881fc)

---

## Choose Your Integration Path

| Path | Best For | Code Required | Setup Time |
|---|---|---|---|
| **Path 1: Zero-Code Wrap** | APIs that already use an API key (e.g., Alchemy RPC, `x-api-key`, `Authorization`) | **0 lines** | 60 seconds |
| **Path 2: The 4-Line Gate** | Turning any public backend route into a paid API | **4 lines** | 2 minutes |
| **Path 3: Direct Mode (Zero-Hop)** | High-throughput production APIs requiring 0ms local verification | **~8 lines** | 5 minutes |

---

## Path 1: Zero-Code Wrap (You Already Have an API Key)

If your API is already protected by a header key (`x-api-key`, `Authorization: Bearer ...`) or a private URL key (like Alchemy `/v2/<KEY>`), **you do not need to edit your backend at all**.

1. Open **https://arcsgate.vercel.app/create** and connect your wallet.
2. Enter a **Name** and paste your **API URL** (select `GET` or `POST`).
3. Check **"My API already uses an API key"**:
   - Choose **`Key in Header`** and enter your header name + secret key, **OR**
   - Choose **`Key in URL`** if your private key is inside the URL (e.g., Alchemy RPC).
4. *(Optional)* Click **Auto-Detect Input** — ArcGate probes your endpoint and fills in a working sample input for callers.
5. Set your price (e.g., `$0.01`) and click **Check & Create My Paid Link**.

ArcGate hides your original URL and private key behind a public paid link (`https://arcgate-gateway.onrender.com/p/<your-slug>`).

---

## Path 2: The 4-Line Gate (Turn Any Public Route Into a Paid API)

To prevent visitors from bypassing ArcGate and calling your server for free, add **4 lines at the very top of your route handler** — before any database query, AI call, or business logic runs.

### Where to Put It
```text
Incoming Request
   │
   ▼
[ 1. ARCGATE 4-LINE GATE ] ──► Missing/wrong secret? Return HTTP 401 immediately.
   │
   ▼ (Valid paid request from ArcGate)
[ 2. Your Existing API Logic ] ──► Return HTTP 200 JSON (automatically billed!)
```

### Next.js App Router (`app/api/your-route/route.ts`)
```ts
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  // --- ARCGATE GATE (Delete these 4 lines to go back to free/public) ---
  if (req.headers.get("x-arcgate-secret") !== process.env.ARCGATE_SECRET) {
    return NextResponse.json({ error: "Locked: requires paid ArcGate access" }, { status: 401 });
  }
  // ---------------------------------------------------------------------

  // Your existing API logic starts here
  return NextResponse.json({ status: "ok", data: "Your protected payload" });
}
```

### Vercel Serverless Function (`api/your-route.js`)
```js
export default async function handler(req, res) {
  // --- ARCGATE GATE (Delete these 4 lines to go back to free/public) ---
  if (req.headers["x-arcgate-secret"] !== process.env.ARCGATE_SECRET) {
    return res.status(401).json({ error: "Locked: requires paid ArcGate access" });
  }
  // ---------------------------------------------------------------------

  // Your existing API logic starts here
  res.status(200).json({ status: "ok", data: "Your protected payload" });
}
```

### Node.js / Express (`server.js`)
```js
function requireArcGate(req, res, next) {
  if (req.headers["x-arcgate-secret"] !== process.env.ARCGATE_SECRET) {
    return res.status(401).json({ error: "Locked: requires paid ArcGate access" });
  }
  next();
}

// Attach to any route you want to monetize:
app.get("/api/rates", requireArcGate, (req, res) => {
  res.json({ pair: "USDC-NGN", rate: 1635.5 });
});
```

### Python / FastAPI (`main.py`)
```python
import os
from fastapi import FastAPI, Header, HTTPException

app = FastAPI()

@app.get("/api/rates")
def get_rates(x_arcgate_secret: str | None = Header(default=None)):
    # --- ARCGATE GATE (Delete these 2 lines to go back to free/public) ---
    if x_arcgate_secret != os.environ.get("ARCGATE_SECRET"):
        raise HTTPException(status_code=401, detail="Locked: requires paid ArcGate access")
    # ---------------------------------------------------------------------

    return {"pair": "USDC-NGN", "rate": 1635.5}
```

### Deploy & Activate
1. Set `ARCGATE_SECRET=your_chosen_secret` in your hosting provider (Vercel, Render, Railway, etc.) and deploy.
2. Go to **https://arcsgate.vercel.app/create**, paste your deployed URL, enter `x-arcgate-secret` + your secret, and click **Check & Create My Paid Link**.
3. ArcGate runs a **2-Step Verification**:
   - **Probe 1 (No secret):** Confirms your server rejects direct access (`401`/`403`).
   - **Probe 2 (With secret):** Confirms your server returns real JSON API data (`200 OK`, not an HTML webpage).

---

## Path 3: Direct Mode (0ms Zero-Hop Verification)

For high-throughput production APIs that want **zero proxy hop** and **0ms local verification**, verify the buyer’s scoped ArcGate Session JWT directly inside your backend using `@arcgate/shared`:

```ts
import { verifyArcGateJwt } from "@arcgate/shared";

export async function handleRequest(req: Request) {
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  const check = await verifyArcGateJwt(token ?? "", process.env.ARCGATE_JWT_SECRET!);

  if (!check.valid) {
    return Response.json({ error: "Payment Required" }, { status: 402 });
  }

  // Zero proxy hop — serve directly from your origin
  return Response.json({ ok: true, sessionId: check.payload?.sid });
}
```

Creators settle accumulated calls on-chain in batches via `ArcGateVault.settleWithVoucher()` using buyer-signed EIP-712 cumulative vouchers (`SpendVoucher(bytes32 sessionId,uint256 cumulativeAmount,uint256 nonce)`).

---

## Calling Paid Links & Connecting AI Agents

### 1. Calling via HTTP (`curl` / `fetch`)
- **Without a key** → returns `HTTP 402 Payment Required` with `X-402-Vault`, `X-402-Amount`, and `X-402-Network: arc-testnet` headers.
- **With a scoped budget key** (from `/try` → **Connect AI Agent**):

```bash
curl -i "https://arcgate-gateway.onrender.com/p/your-slug" \
  -H "Authorization: Bearer <YOUR_SCOPED_ARCGATE_KEY>"
```

- Every `HTTP 2xx` response deducts the exact per-call USDC price and returns `x-arcgate-cost-usdc`, `x-arcgate-remaining-usdc`, and `x-arcgate-receipt-id` headers.
- Any `4xx`/`5xx` error or timeout costs **`$0.00`**.

### 2. Connecting Claude Desktop, Cursor, or Any MCP Agent
Every published link is automatically exposed as a paid **MCP tool** at `/mcp`:

```json
{
  "mcpServers": {
    "arcgate": {
      "url": "https://arcgate-gateway.onrender.com/mcp",
      "headers": {
        "Authorization": "Bearer <YOUR_SCOPED_ARCGATE_KEY>"
      }
    }
  }
}
```

Autonomous agents can also auto-discover available tools and `x402` payment metadata at:
`GET https://arcgate-gateway.onrender.com/.well-known/mcp.json`

---

## Discontinuing / Going Back to Free & Public (Zero Lock-In)

You own your API 100%:
1. **Remove the 4-line gate** from your route handler and redeploy — your API is immediately public/free again.
2. *(Optional)* Call `updateEndpoint(endpointId, price, false)` on `ArcGateVault` to stop new paid sessions. You can still withdraw any settled USDC earnings anytime via **Cash Out** on `/create`.
