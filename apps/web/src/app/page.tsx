"use client";

import { useCallback, useEffect, useState } from "react";
import { ExternalLink, Shield, Sparkles, Wallet } from "lucide-react";
import {
  ARC_TESTNET_CHAIN_ID,
  formatUsdc,
  type CallReceipt,
  type EndpointRecord,
  type SessionMandate,
} from "@arcgate/shared";
import { BuyerAgentPanel } from "@/components/BuyerAgentPanel";
import { CreatorPanel } from "@/components/CreatorPanel";
import {
  GATEWAY_URL,
  VAULT_ADDRESS,
  connectBrowserWallet,
  fetchWalletBalances,
  getExplorerAddressUrl,
} from "@/lib/arc";

export default function HomePage() {
  const [tab, setTab] = useState<"buyer" | "creator">("buyer");
  const [walletAddress, setWalletAddress] = useState<`0x${string}` | null>(null);
  const [usdcBalance, setUsdcBalance] = useState<bigint>(0n);
  const [creatorEarnings, setCreatorEarnings] = useState<bigint>(0n);
  const [endpoints, setEndpoints] = useState<
    Omit<EndpointRecord, "originSecret">[]
  >([]);
  const [sessions, setSessions] = useState<SessionMandate[]>([]);
  const [receipts, setReceipts] = useState<CallReceipt[]>([]);
  const [gatewayOnline, setGatewayOnline] = useState(false);
  const [walletErr, setWalletErr] = useState<string | null>(null);

  const refreshData = useCallback(async () => {
    try {
      const [epRes, sessRes, rcptRes] = await Promise.all([
        fetch(`${GATEWAY_URL}/api/endpoints`),
        fetch(`${GATEWAY_URL}/api/sessions`),
        fetch(`${GATEWAY_URL}/api/receipts`),
      ]);
      if (epRes.ok) {
        const j = (await epRes.json()) as {
          endpoints: Omit<EndpointRecord, "originSecret">[];
        };
        setEndpoints(j.endpoints);
        setGatewayOnline(true);
      }
      if (sessRes.ok) {
        const j = (await sessRes.json()) as { sessions: SessionMandate[] };
        setSessions(j.sessions);
      }
      if (rcptRes.ok) {
        const j = (await rcptRes.json()) as { receipts: CallReceipt[] };
        setReceipts(j.receipts);
      }
    } catch {
      setGatewayOnline(false);
    }

    if (walletAddress) {
      const bal = await fetchWalletBalances(walletAddress);
      setUsdcBalance(bal.usdcBalance);
      setCreatorEarnings(bal.creatorEarnings);
    }
  }, [walletAddress]);

  useEffect(() => {
    void refreshData();
  }, [refreshData]);

  async function handleConnect() {
    setWalletErr(null);
    try {
      const addr = await connectBrowserWallet();
      setWalletAddress(addr);
      const bal = await fetchWalletBalances(addr);
      setUsdcBalance(bal.usdcBalance);
      setCreatorEarnings(bal.creatorEarnings);
    } catch (err) {
      setWalletErr(err instanceof Error ? err.message : "Wallet connection failed");
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-white">ArcGate</h1>
                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                  Arc Testnet · {ARC_TESTNET_CHAIN_ID}
                </span>
              </div>
              <p className="text-xs text-zinc-400">
                Bounded Agent Spending Mandates &amp; Pay-Per-Call MCP Gateway
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={getExplorerAddressUrl(VAULT_ADDRESS)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 font-mono text-xs text-zinc-300 hover:border-zinc-700"
            >
              Vault {VAULT_ADDRESS.slice(0, 6)}...{VAULT_ADDRESS.slice(-4)}
              <ExternalLink className="h-3 w-3 text-zinc-500" />
            </a>

            {walletAddress ? (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 font-mono text-xs text-emerald-300">
                <Wallet className="h-3.5 w-3.5" />
                <span>
                  {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
                </span>
                <span className="text-zinc-400">|</span>
                <span>${formatUsdc(usdcBalance)} USDC</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleConnect}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-zinc-200"
              >
                <Wallet className="h-3.5 w-3.5" />
                Connect Arc Wallet
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        {walletErr && (
          <div className="mb-4 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs text-rose-200">
            {walletErr}
          </div>
        )}

        {!gatewayOnline && (
          <div className="mb-6 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
            Gateway offline at <code className="font-mono">{GATEWAY_URL}</code>. Start it
            with <code className="font-mono">npm run dev:gateway</code> to run live
            Origin-Lock checks, API calls, and MCP tool invocations.
          </div>
        )}

        {/* Mode Switcher */}
        <div className="mb-6 flex items-center justify-between gap-4">
          <div className="inline-flex rounded-lg border border-zinc-800 bg-zinc-900 p-1">
            <button
              type="button"
              onClick={() => setTab("buyer")}
              className={`rounded-md px-4 py-1.5 text-sm font-medium transition ${
                tab === "buyer"
                  ? "bg-emerald-500 text-zinc-950"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Buyer &amp; AI Agent Playground
            </button>
            <button
              type="button"
              onClick={() => setTab("creator")}
              className={`rounded-md px-4 py-1.5 text-sm font-medium transition ${
                tab === "creator"
                  ? "bg-emerald-500 text-zinc-950"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Creator Studio (Origin-Lock &amp; 95/5 Payout)
            </button>
          </div>

          <div className="hidden items-center gap-1.5 text-xs text-zinc-400 sm:flex">
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            Native USDC Gas · 0.5s Finality · x402 + MCP Ready
          </div>
        </div>

        {tab === "buyer" ? (
          <BuyerAgentPanel
            walletAddress={walletAddress}
            endpoints={endpoints}
            sessions={sessions}
            receipts={receipts}
            onRefresh={refreshData}
          />
        ) : (
          <CreatorPanel
            walletAddress={walletAddress}
            creatorEarnings={creatorEarnings}
            endpoints={endpoints}
            onRefresh={refreshData}
          />
        )}
      </main>
    </div>
  );
}
