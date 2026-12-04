"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ExternalLink, Shield, Sparkles, Wallet } from "lucide-react";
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

export default function ConsolePage() {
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
    <div className="arc-ambient-bg relative min-h-screen text-[#E8EEF8]">
      <div aria-hidden="true" className="arc-grid-overlay pointer-events-none fixed inset-0 z-0" />

      {/* Floating Mirror Header */}
      <header className="sticky top-4 z-40 mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mirror-surface flex flex-wrap items-center justify-between gap-4 rounded-2xl px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-300 transition hover:border-white/25 hover:text-white"
              title="Back to Landing Page"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-white/20 to-sky-400/20 text-sky-300 ring-1 ring-white/20">
              <Shield className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-base font-bold tracking-tight text-white">
                  ArcGate Console
                </h1>
                <span className="rounded-full border border-sky-400/30 bg-sky-500/15 px-2 py-0.5 font-mono text-[10px] text-sky-200">
                  Arc {ARC_TESTNET_CHAIN_ID}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Bounded Agent Mandates · Origin-Lock · MCP Gateway
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={getExplorerAddressUrl(VAULT_ADDRESS)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5 font-mono text-xs text-slate-300 transition hover:border-white/25 hover:text-white"
            >
              Vault {VAULT_ADDRESS.slice(0, 6)}...{VAULT_ADDRESS.slice(-4)}
              <ExternalLink className="h-3 w-3 text-slate-400" />
            </a>

            {walletAddress ? (
              <div className="flex items-center gap-2 rounded-xl border border-sky-400/35 bg-sky-500/10 px-3 py-1.5 font-mono text-xs text-sky-200">
                <Wallet className="h-3.5 w-3.5 text-sky-400" />
                <span>
                  {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
                </span>
                <span className="text-white/20">|</span>
                <span className="text-white">${formatUsdc(usdcBalance)} USDC</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleConnect}
                className="btn-mirror-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
              >
                <Wallet className="h-3.5 w-3.5" />
                Connect Arc Wallet
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6">
        {walletErr && (
          <div className="mb-4 rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
            {walletErr}
          </div>
        )}

        {!gatewayOnline && (
          <div className="mb-6 rounded-xl border border-amber-400/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-100 backdrop-blur-md">
            Gateway offline at <code className="font-mono text-amber-300">{GATEWAY_URL}</code>.
            Start it with <code className="font-mono text-white">npm run dev:gateway</code>{" "}
            to run live Origin-Lock checks, Edge Proxy metering, and MCP tool calls.
          </div>
        )}

        {/* Liquid-Glass Mode Switcher */}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div className="mirror-surface inline-flex rounded-xl p-1">
            <button
              type="button"
              onClick={() => setTab("buyer")}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                tab === "buyer"
                  ? "bg-white text-[#05070C] shadow"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Buyer &amp; AI Agent Playground
            </button>
            <button
              type="button"
              onClick={() => setTab("creator")}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                tab === "creator"
                  ? "bg-white text-[#05070C] shadow"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Creator Studio (Origin-Lock &amp; 95/5)
            </button>
          </div>

          <div className="hidden items-center gap-1.5 text-xs text-slate-400 sm:flex">
            <Sparkles className="h-3.5 w-3.5 text-sky-400" />
            Native USDC Gas · 0.5s Finality · x402 + MCP
          </div>
        </div>

        <div className="animate-reveal">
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
        </div>
      </main>
    </div>
  );
}
