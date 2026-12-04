"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowUpRight,
  Check,
  Copy,
  Globe,
  KeyRound,
  Layers,
  Lock,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Zap,
} from "lucide-react";
import { ARC_TESTNET_CHAIN_ID } from "@arcgate/shared";
import { VAULT_ADDRESS, getExplorerAddressUrl } from "@/lib/arc";
import { HeroSettlementPrism } from "./HeroSettlementPrism";
import { MirrorCard } from "./MirrorCard";

const MCP_SNIPPET = `{
  "mcpServers": {
    "arcgate": {
      "url": "https://arcgate.app/mcp",
      "headers": {
        "Authorization": "Bearer <SCOPED_ARCGATE_SUBKEY>"
      }
    }
  }
}`;

export function LandingPage() {
  const [archMode, setArchMode] = useState<"direct" | "proxy">("direct");
  const [originLocked, setOriginLocked] = useState(true);
  const [copied, setCopied] = useState(false);

  function copyMcp() {
    navigator.clipboard?.writeText(MCP_SNIPPET);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="arc-ambient-bg relative min-h-screen text-[#E8EEF8]">
      {/* Architectural Background Grid */}
      <div aria-hidden="true" className="arc-grid-overlay pointer-events-none fixed inset-0 z-0" />

      {/* Floating Frosted Glass Navbar */}
      <header className="sticky top-4 z-40 mx-auto max-w-6xl px-4 sm:px-6">
        <nav className="mirror-surface flex items-center justify-between rounded-2xl px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-white/20 to-sky-400/20 text-sky-300 ring-1 ring-white/20">
              <Shield className="h-4 w-4" />
            </div>
            <span className="font-display text-base font-bold tracking-tight text-white">
              ArcGate
            </span>
          </Link>

          <div className="hidden items-center gap-7 text-sm text-slate-300 md:flex">
            <a href="#architecture" className="transition hover:text-white">
              Dual Mode
            </a>
            <a href="#mandates" className="transition hover:text-white">
              Mandates
            </a>
            <a href="#mcp" className="transition hover:text-white">
              MCP &amp; x402
            </a>
            <a href="#vault" className="transition hover:text-white">
              Arc Vault
            </a>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href={getExplorerAddressUrl(VAULT_ADDRESS)}
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-xs text-slate-300 transition hover:border-white/25 hover:text-white sm:inline-flex"
            >
              Arc Testnet
              <ArrowUpRight className="h-3 w-3" />
            </a>
            <Link
              href="/app"
              className="btn-mirror-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold sm:text-sm"
            >
              Launch Console
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </nav>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 pb-28 pt-16 sm:px-6 sm:pt-24">
        {/* HERO SECTION */}
        <section className="animate-reveal mx-auto max-w-4xl text-center">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1 text-xs text-sky-200 backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
            Live on Circle Arc Testnet · Native USDC Gas · 0.5s Finality
          </div>

          <h1 className="chrome-text mt-6 font-display text-4xl font-bold leading-[1.06] tracking-tight sm:text-6xl lg:text-[68px]">
            Programmable spending mandates for the agentic internet.
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            ArcGate turns any authenticated API or regional data feed into a pay-per-call
            USDC endpoint and MCP tool—with zero-hop verification, strict per-tool caps,
            and sub-second settlement on Arc.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              href="/app"
              className="btn-mirror-primary inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold"
            >
              Open Interactive Console
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <a
              href="#architecture"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-6 py-3.5 text-sm font-medium text-white backdrop-blur-md transition hover:border-white/30 hover:bg-white/[0.08]"
            >
              Explore Dual-Mode Architecture
            </a>
          </div>
        </section>

        {/* INTERACTIVE HERO PRISM WITH FLOOR REFLECTION */}
        <section className="mt-14 sm:mt-20">
          <HeroSettlementPrism />
        </section>

        {/* WHY ARCGATE — CLEAR VALUE STRIP */}
        <section className="mt-20 grid gap-5 md:grid-cols-3">
          <MirrorCard tilt className="p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/15 text-sky-300 ring-1 ring-sky-400/30">
              <Globe className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-lg font-semibold text-white">
              Monetize without Stripe
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Built for global builders and exclusive regional data—from Lagos parallel FX
              corridors to local logistics APIs—where card rails fail and $0.01 micro-calls
              are impossible.
            </p>
          </MirrorCard>

          <MirrorCard tilt className="p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/15 text-blue-300 ring-1 ring-blue-400/30">
              <KeyRound className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-lg font-semibold text-white">
              Money with a mandate
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Fund one Arc USDC vault and mint scoped sub-keys locked to a single tool and
              hard cap. A looping agent or leaked key can never drain your wallet.
            </p>
          </MirrorCard>

          <MirrorCard tilt className="p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-400/30">
              <Zap className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-lg font-semibold text-white">
              Instant MCP &amp; x402
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Every registered API automatically publishes an MCP tool manifest, OpenAPI
              spec, and x402 payment challenge so Claude, Cursor, and custom bots pay per
              call immediately.
            </p>
          </MirrorCard>
        </section>

        {/* DUAL-MODE ARCHITECTURE SWITCHER */}
        <section id="architecture" className="mt-28">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-xl">
              <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Two deployment modes. Zero lock-in.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
                Keep your own production request path with 0ms offline verification, or
                launch in seconds through ArcGate’s Origin-Locked edge proxy.
              </p>
            </div>

            {/* Liquid-glass toggle pill */}
            <div className="mirror-surface inline-flex rounded-xl p-1">
              <button
                type="button"
                onClick={() => setArchMode("direct")}
                className={`rounded-lg px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                  archMode === "direct"
                    ? "bg-white text-[#05070C] shadow"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                Mode A · Zero-Hop Direct
              </button>
              <button
                type="button"
                onClick={() => setArchMode("proxy")}
                className={`rounded-lg px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                  archMode === "proxy"
                    ? "bg-white text-[#05070C] shadow"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                Mode B · Edge Proxy + Origin-Lock
              </button>
            </div>
          </div>

          <MirrorCard className="mt-8 p-6 sm:p-8">
            {archMode === "direct" ? (
              <div className="grid items-center gap-8 lg:grid-cols-2">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-lg bg-sky-500/15 px-3 py-1 font-mono text-xs text-sky-300">
                    <Layers className="h-3.5 w-3.5" />
                    0ms Offline Verification
                  </div>
                  <h3 className="mt-4 font-display text-2xl font-semibold text-white">
                    Your server stays 100% on the hot path.
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300">
                    Buyers attach a scoped ArcGate Session JWT and a lightweight EIP-712
                    cumulative spend voucher. Your backend verifies the signature locally
                    in 0ms—zero extra proxy hops, zero added latency—and claims settled
                    USDC on Arc in a single batch transaction.
                  </p>
                  <ul className="mt-5 space-y-2.5 text-sm text-slate-300">
                    <li className="flex items-center gap-2.5">
                      <Check className="h-4 w-4 text-sky-400" />
                      Zero ArcGate downtime exposure on your production SLA
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Check className="h-4 w-4 text-sky-400" />
                      Pre-allocated credit slices prevent parallel overspend
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Check className="h-4 w-4 text-sky-400" />
                      Supports EOAs and ERC-1271 smart / Circle Agent Wallets
                    </li>
                  </ul>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#050811] p-5 font-mono text-xs leading-relaxed text-slate-300">
                  <div className="mb-3 flex items-center justify-between text-[11px] text-slate-500">
                    <span>creator-backend.ts</span>
                    <span className="text-sky-400">0ms local check</span>
                  </div>
                  <pre className="overflow-x-auto text-sky-100/90">
{`import { verifyArcGateJwt } from "@arcgate/shared";

export async function handleFxRequest(req: Request) {
  const token = req.headers.get("authorization")?.slice(7);
  const { valid, payload } = await verifyArcGateJwt(token, SECRET);

  if (!valid) return new Response("402 Required", { status: 402 });

  // Serve data directly from your origin — zero proxy hop
  return Response.json(await getLagosParallelRates());
}`}
                  </pre>
                </div>
              </div>
            ) : (
              <div className="grid items-center gap-8 lg:grid-cols-2">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-lg bg-blue-500/15 px-3 py-1 font-mono text-xs text-blue-300">
                    <Lock className="h-3.5 w-3.5" />
                    Automated Origin-Lock Preflight
                  </div>
                  <h3 className="mt-4 font-display text-2xl font-semibold text-white">
                    No backend changes. Accident-proof activation.
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300">
                    Before any proxied route goes live, ArcGate sends an unauthenticated
                    probe to your origin without <code className="text-sky-300">x-arcgate-secret</code>.
                    If your origin responds <code className="text-rose-300">200 OK</code>,
                    activation is automatically blocked so you never accidentally leak free
                    calls.
                  </p>
                  <div className="mt-5 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setOriginLocked(true)}
                      className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                        originLocked
                          ? "bg-sky-400 text-[#05070C]"
                          : "border border-white/15 bg-white/5 text-slate-300"
                      }`}
                    >
                      Simulate Locked Origin (401)
                    </button>
                    <button
                      type="button"
                      onClick={() => setOriginLocked(false)}
                      className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                        !originLocked
                          ? "bg-rose-400 text-[#05070C]"
                          : "border border-white/15 bg-white/5 text-slate-300"
                      }`}
                    >
                      Simulate Exposed Origin (200)
                    </button>
                  </div>
                </div>

                <div
                  className={`rounded-xl border p-5 transition-all duration-300 ${
                    originLocked
                      ? "border-sky-400/40 bg-sky-500/10"
                      : "border-rose-400/40 bg-rose-500/10"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {originLocked ? (
                      <ShieldCheck className="h-5 w-5 text-sky-300" />
                    ) : (
                      <ShieldAlert className="h-5 w-5 text-rose-300" />
                    )}
                    <span className="font-mono text-xs font-semibold uppercase tracking-wider text-white">
                      {originLocked
                        ? "Origin-Lock Verified · HTTP 401"
                        : "Activation Blocked · HTTP 200"}
                    </span>
                  </div>
                  <p className="mt-3 text-sm text-slate-200">
                    {originLocked
                      ? "Your origin rejected the unauthenticated probe. Route /p/ngn-fx-rates is safe to activate and meter."
                      : "Your origin returned 200 OK without x-arcgate-secret. Lock down your server before activating to prevent bypass."}
                  </p>
                </div>
              </div>
            )}
          </MirrorCard>
        </section>

        {/* MANDATES + MCP BENTO */}
        <section id="mandates" className="mt-24 grid gap-6 lg:grid-cols-12">
          <MirrorCard className="p-7 lg:col-span-5" tilt>
            <h3 className="font-display text-2xl font-semibold text-white">
              2xx-Only Billing &amp; Instant Refunds
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Only successful HTTP 2xx responses decrement the mandate. Every 5xx error or
              upstream timeout costs <strong className="text-white">$0.00</strong> and
              still generates a signed receipt. Unspent USDC withdraws back to the buyer
              in 0.5 seconds.
            </p>
            <div className="mt-6 space-y-2.5 font-mono text-xs">
              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#070B14] px-4 py-3">
                <span className="text-slate-300">GET /p/ngn-fx-rates</span>
                <span className="text-sky-300">200 OK · $0.01</span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-amber-400/25 bg-amber-400/5 px-4 py-3">
                <span className="text-slate-300">GET /p/flaky-origin</span>
                <span className="text-amber-300">500 ERR · $0.00</span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#070B14] px-4 py-3">
                <span className="text-slate-300">refundSession()</span>
                <span className="text-white">0.5s · $0.99 returned</span>
              </div>
            </div>
          </MirrorCard>

          <MirrorCard id="mcp" className="p-7 lg:col-span-7" tilt>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="flex items-center gap-2 font-display text-2xl font-semibold text-white">
                  <Terminal className="h-5 w-5 text-sky-400" />
                  Plug into Claude &amp; Cursor in 10 seconds
                </h3>
                <p className="mt-1.5 text-sm text-slate-400">
                  One scoped ArcGate sub-key unlocks every tool on the gateway over
                  Streamable HTTP MCP.
                </p>
              </div>
              <button
                type="button"
                onClick={copyMcp}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/10"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-sky-400" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied" : "Copy MCP JSON"}
              </button>
            </div>
            <pre className="mt-5 overflow-x-auto rounded-xl border border-white/10 bg-[#050811] p-4 font-mono text-xs leading-relaxed text-sky-100/90">
              {MCP_SNIPPET}
            </pre>
          </MirrorCard>
        </section>

        {/* ON-CHAIN PROOF & FINAL CTA */}
        <section id="vault" className="mt-24">
          <MirrorCard className="p-8 text-center sm:p-12" glowColor="rgba(59, 130, 246, 0.25)">
            <h2 className="chrome-text font-display text-3xl font-bold tracking-tight sm:text-5xl">
              Deployed, audited, and live on Arc Testnet.
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Built in partnership with Arc Studio with 92 passing Foundry unit, fuzz, and
              vault-solvency invariant tests. Test Origin-Lock, mint a capped USDC mandate,
              fire live MCP tool calls, and trigger a 95/5 creator payout right now.
            </p>

            <div className="mx-auto mt-8 grid max-w-3xl gap-3 text-left sm:grid-cols-3">
              <div className="rounded-xl border border-white/10 bg-[#060A13]/90 p-4">
                <div className="text-xs text-slate-400">ArcGateVault</div>
                <a
                  href={getExplorerAddressUrl(VAULT_ADDRESS)}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-flex items-center gap-1 font-mono text-xs text-sky-300 hover:underline"
                >
                  {VAULT_ADDRESS.slice(0, 10)}...{VAULT_ADDRESS.slice(-6)}
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#060A13]/90 p-4">
                <div className="text-xs text-slate-400">Network &amp; Gas</div>
                <div className="mt-1 font-mono text-xs text-white">
                  Arc Testnet ({ARC_TESTNET_CHAIN_ID}) · USDC
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#060A13]/90 p-4">
                <div className="text-xs text-slate-400">Protocol Split</div>
                <div className="mt-1 font-mono text-xs text-white">
                  95% Creator / 5% Treasury
                </div>
              </div>
            </div>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/app"
                className="btn-mirror-primary inline-flex items-center gap-2 rounded-xl px-7 py-3.5 text-sm font-semibold"
              >
                Launch Live Console
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <a
                href={getExplorerAddressUrl(VAULT_ADDRESS)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-6 py-3.5 text-sm font-medium text-white transition hover:border-white/30 hover:bg-white/[0.08]"
              >
                Inspect on Arc Explorer
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </MirrorCard>
        </section>
      </main>
    </div>
  );
}
