"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  CheckCircle2,
  Coins,
  Cpu,
  ExternalLink,
  Globe,
  KeyRound,
  Layers,
  Lock,
  Maximize2,
  MessageSquare,
  Minimize2,
  Moon,
  Network,
  Play,
  ShieldCheck,
  Sparkles,
  Sun,
  Zap,
} from "lucide-react";
import { VAULT_ADDRESS, getExplorerAddressUrl } from "@/lib/arc";

const TOTAL_SLIDES = 9;

const SPEAKER_NOTES: string[] = [
  "Open strong: ArcGate turns any authenticated API, regional data feed, or private API key into instant pay-per-call USDC income and an MCP tool—live on Circle Arc Testnet.",
  "Share the real story: Card rails exclude builders across Africa and make $0.01 calls impossible ($0.30 Stripe fee). Even today I needed $0.30 of Claude calls without borrowing a login or buying another $20/mo subscription.",
  "Point directly to Circle Arc's Request for Builders: ArcGate hits 3 of Arc's 4 official frontiers simultaneously—Agentic Economy, Money with a Mandate, and Global Money / Stablecoin FX.",
  "Toggle Mode A vs Mode B live on this slide: Serious APIs keep 0ms zero-hop latency via local JWT verification, while anyone else wraps an existing key (like Alchemy) in 0 lines or drops our 4-line gate.",
  "Highlight the Arc Studio partnership: Built, reviewed across 3 security rounds, and verified with 92 Foundry tests (unit, fuzz, invariant). Mention per-session price snapshotting and ERC-1271 smart wallet readiness.",
  "These 4 innovations came straight from real stress-testing: Probe 2 blocks HTML pages, Key-in-URL hid our Alchemy RPC key, empty POST proved 2xx-only $0.00 billing live, and apiCatalog learns repeat hosts.",
  "Explain the 'Less Is More' UX pivot: We threw out dark crypto jargon and rebuilt around plain-English workflows, strict wallet isolation, built-in Circle Testnet Faucet, and human-readable API actions.",
  "Use these 4 live launch buttons to jump straight into your deployed Weather API, /create, and /try—show 401 Locked -> Create Paid Link -> Pay $0.01 -> Refund -> Delete 4 lines to go public again.",
  "Close on the business model (atomic 5% Solidity split + Pro SaaS) and the massive Phase 2 unlock: variable token metering for fractional LLM/GPU compute + <500ms Circle Gateway cross-chain top-ups.",
];

export default function PitchDeckPage() {
  const [slide, setSlide] = useState(0);
  const [dir, setDir] = useState<"next" | "prev">("next");
  const [isDarkStage, setIsDarkStage] = useState(true);
  const [showNotes, setShowNotes] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [archTab, setArchTab] = useState<"direct" | "proxy">("proxy");

  const goNext = useCallback(() => {
    setDir("next");
    setSlide((s) => Math.min(TOTAL_SLIDES - 1, s + 1));
  }, []);

  const goPrev = useCallback(() => {
    setDir("prev");
    setSlide((s) => Math.max(0, s - 1));
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (typeof document === "undefined") return;
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      void document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight" || e.key === " " || e.key === "PageDown") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        goPrev();
      } else if (e.key.toLowerCase() === "f") {
        toggleFullscreen();
      } else if (e.key.toLowerCase() === "n") {
        setShowNotes((v) => !v);
      } else if (e.key >= "1" && e.key <= "9") {
        const idx = Number(e.key) - 1;
        if (idx < TOTAL_SLIDES) {
          setDir(idx > slide ? "next" : "prev");
          setSlide(idx);
        }
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goNext, goPrev, toggleFullscreen, slide]);

  const stageBg = isDarkStage
    ? "bg-[#040711] text-white"
    : "arc-daylight-bg text-slate-900";
  const cardClass = isDarkStage
    ? "border border-white/12 bg-white/[0.045] backdrop-blur-2xl shadow-[0_24px_80px_-24px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.16)]"
    : "mirror-glass";
  const mutedText = isDarkStage ? "text-slate-300" : "text-slate-600";
  const subtleBox = isDarkStage
    ? "border border-white/10 bg-white/[0.04]"
    : "border border-slate-200/80 bg-white/85";

  const animClass = dir === "next" ? "animate-slide-next" : "animate-slide-prev";

  return (
    <div
      className={`relative flex min-h-screen flex-col justify-between overflow-hidden transition-colors duration-500 ${stageBg}`}
    >
      {/* Ambient Cinematic Light Effects & Flickering Stage Beams */}
      <div
        aria-hidden="true"
        className={`animate-orb pointer-events-none fixed -left-24 -top-24 h-[520px] w-[520px] rounded-full blur-3xl ${
          isDarkStage ? "bg-blue-600/25" : "bg-sky-300/35"
        }`}
      />
      <div
        aria-hidden="true"
        className={`animate-orb-reverse pointer-events-none fixed -bottom-24 -right-24 h-[520px] w-[520px] rounded-full blur-3xl ${
          isDarkStage ? "bg-cyan-500/20" : "bg-indigo-300/30"
        }`}
      />
      {/* Flickering Diagonal Prism Spotlight */}
      <div
        aria-hidden="true"
        className={`animate-strobe pointer-events-none fixed left-1/2 top-0 h-[62vh] w-[72vw] -translate-x-1/2 rounded-full blur-[110px] ${
          isDarkStage
            ? "bg-gradient-to-b from-sky-500/20 via-indigo-500/10 to-transparent"
            : "bg-gradient-to-b from-blue-300/25 via-cyan-200/10 to-transparent"
        }`}
      />
      {/* Subtle Optical Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 opacity-30"
        style={{
          backgroundImage: isDarkStage
            ? "linear-gradient(to right, rgba(148,163,184,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.08) 1px, transparent 1px)"
            : "radial-gradient(rgba(37,99,235,0.14) 1px, transparent 1px)",
          backgroundSize: isDarkStage ? "56px 56px" : "28px 28px",
        }}
      />

      {/* TOP STAGE BAR */}
      <header className="relative z-30 flex items-center justify-between px-6 py-4 sm:px-10">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className={`inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
              isDarkStage
                ? "border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"
                : "border border-slate-200 bg-white/80 text-slate-700 hover:bg-white"
            }`}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Exit Deck
          </Link>
          <div className="flex items-center gap-2">
            <span className="animate-flicker inline-flex h-2.5 w-2.5 rounded-full bg-sky-400" />
            <span className="font-display text-sm font-bold tracking-tight">
              ArcGate · Dec 5 Live Build Pitch
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className={`hidden font-mono text-xs sm:inline ${mutedText}`}>
            Slide {slide + 1} / {TOTAL_SLIDES}
          </span>
          <button
            type="button"
            onClick={() => setShowNotes((v) => !v)}
            title="Toggle speaker notes (N)"
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
              showNotes
                ? "bg-sky-500 text-slate-950"
                : isDarkStage
                ? "border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
                : "border border-slate-200 bg-white/80 text-slate-700"
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Notes</span>
          </button>
          <button
            type="button"
            onClick={() => setIsDarkStage((v) => !v)}
            title="Switch Stage Theme"
            className={`inline-flex h-8 w-8 items-center justify-center rounded-xl transition ${
              isDarkStage
                ? "border border-white/15 bg-white/5 text-sky-300 hover:bg-white/10"
                : "border border-slate-200 bg-white/80 text-blue-700"
            }`}
          >
            {isDarkStage ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            title="Fullscreen (F)"
            className={`inline-flex h-8 w-8 items-center justify-center rounded-xl transition ${
              isDarkStage
                ? "border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"
                : "border border-slate-200 bg-white/80 text-slate-700"
            }`}
          >
            {isFullscreen ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
          </button>
        </div>
      </header>

      {/* MAIN SLIDE CANVAS */}
      <main className="relative z-20 mx-auto flex w-full max-w-[1320px] flex-1 items-center px-6 py-4 sm:px-12">
        <div key={slide} className={`w-full ${animClass}`}>
          {/* ==================== SLIDE 1: COVER ==================== */}
          {slide === 0 && (
            <div className="relative mx-auto max-w-5xl text-center">
              {/* Flickering Optical Arc Emblem */}
              <div className="relative mx-auto mb-8 flex h-24 w-24 items-center justify-center">
                <span className="animate-halo absolute inset-0 rounded-3xl border border-sky-400/50" />
                <span
                  className="animate-halo absolute -inset-3 rounded-3xl border border-blue-500/30"
                  style={{ animationDelay: "0.7s" }}
                />
                <div className="animate-flicker relative flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-600 via-sky-400 to-indigo-600 text-white shadow-2xl shadow-sky-500/40">
                  <Sparkles className="h-9 w-9" />
                </div>
              </div>

              <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/35 bg-sky-500/10 px-4 py-1.5 font-mono text-xs font-semibold text-sky-300">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                LIVE ON CIRCLE ARC TESTNET · BUILT WITH ARC STUDIO
              </div>

              <h1
                className={`mt-6 font-display text-5xl font-bold leading-[1.03] tracking-tight sm:text-7xl lg:text-[82px] ${
                  isDarkStage
                    ? "bg-gradient-to-r from-white via-sky-200 to-blue-400 bg-clip-text text-transparent"
                    : "prism-text"
                }`}
              >
                ArcGate
              </h1>
              <p className={`mx-auto mt-5 max-w-3xl text-xl font-medium sm:text-2xl ${mutedText}`}>
                Turn any API, regional data feed, or private key into{" "}
                <span className={isDarkStage ? "text-white" : "text-slate-900"}>
                  instant pay-per-call USDC income
                </span>{" "}
                and an MCP tool for AI agents.
              </p>

              <div className="mx-auto mt-10 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { k: "Finality", v: "~0.5s Arc" },
                  { k: "Vault Tests", v: "92 / 92 Pass" },
                  { k: "Protocol Split", v: "95% / 5%" },
                  { k: "Agent Ready", v: "x402 + MCP" },
                ].map((m) => (
                  <div key={m.k} className={`rounded-2xl p-4 ${cardClass}`}>
                    <div className={`text-[11px] font-medium ${mutedText}`}>{m.k}</div>
                    <div className="mt-1 font-display text-lg font-bold text-sky-400">
                      {m.v}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== SLIDE 2: THE PROBLEM ==================== */}
          {slide === 1 && (
            <div className="space-y-7">
              <div>
                <span className="font-mono text-xs font-bold uppercase tracking-widest text-rose-400">
                  01 · The Problem
                </span>
                <h2 className="mt-2 font-display text-4xl font-bold tracking-tight sm:text-5xl">
                  Micro-monetization is broken for both humans &amp; AI agents.
                </h2>
              </div>

              <div className="grid gap-5 md:grid-cols-3">
                <div className={`rounded-3xl p-7 ${cardClass}`}>
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-400">
                    <Globe className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-xl font-bold">
                    Card Rails Fail Global Builders
                  </h3>
                  <p className={`mt-2 text-sm leading-relaxed ${mutedText}`}>
                    Builders in Nigeria &amp; the Global South can’t easily access Stripe
                    metered billing—and card fees (<code>$0.30 + 2.9%</code>) make{" "}
                    <code>$0.01</code> API calls mathematically impossible.
                  </p>
                </div>

                <div className={`rounded-3xl p-7 ${cardClass}`}>
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-400">
                    <Bot className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-xl font-bold">
                    Subscription Fatigue &amp; Agent Friction
                  </h3>
                  <p className={`mt-2 text-sm leading-relaxed ${mutedText}`}>
                    AI agents can’t hold credit cards, and builders shouldn’t buy fifteen{" "}
                    <code>$20/mo</code> plans (or borrow a friend’s Claude login!) just
                    to make 10 API calls.
                  </p>
                </div>

                <div className={`rounded-3xl p-7 ${cardClass}`}>
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-400">
                    <Lock className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-xl font-bold">
                    Raw x402 Is Just a Protocol
                  </h3>
                  <p className={`mt-2 text-sm leading-relaxed ${mutedText}`}>
                    Teams still have to build spend caps, origin bypass protection,
                    2xx-only fairness, signed receipts, and MCP tooling from scratch.
                  </p>
                </div>
              </div>

              {/* Animated Fee Comparison Bar */}
              <div className={`rounded-3xl p-6 ${cardClass}`}>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                  <span>Cost to settle a $0.01 API call</span>
                  <span className="font-mono text-sky-400">750× cheaper on Circle Arc</span>
                </div>
                <div className="mt-4 space-y-3">
                  <div>
                    <div className="mb-1 flex justify-between font-mono text-xs text-rose-300">
                      <span>Stripe / Card Rails</span>
                      <span>$0.3003 fee (3,003% of call value)</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div className="h-full w-full rounded-full bg-gradient-to-r from-rose-500 to-orange-400" />
                    </div>
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between font-mono text-xs text-emerald-300">
                      <span>ArcGate on Circle Arc (Pre-Funded Session)</span>
                      <span>~$0.0004 native USDC gas · 0.5s finality</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div className="h-full w-[4%] animate-pulse rounded-full bg-gradient-to-r from-emerald-400 to-sky-400" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== SLIDE 3: WHY ARC ==================== */}
          {slide === 2 && (
            <div className="space-y-7">
              <div>
                <span className="font-mono text-xs font-bold uppercase tracking-widest text-sky-400">
                  02 · Ecosystem Fit
                </span>
                <h2 className="mt-2 font-display text-4xl font-bold tracking-tight sm:text-5xl">
                  Built natively for 3 of Arc’s 4 official frontiers.
                </h2>
              </div>

              <div className="grid gap-5 md:grid-cols-3">
                {[
                  {
                    icon: Bot,
                    tag: "Frontier #2",
                    title: "The Agentic Economy",
                    desc: "Pay-per-call USDC settlement and Streamable HTTP MCP gateway so autonomous agents discover and pay tools out of the box.",
                    color: "text-sky-400 bg-sky-500/15",
                  },
                  {
                    icon: KeyRound,
                    tag: "Frontier #4",
                    title: "Money With a Mandate",
                    desc: "Scoped per-tool session keys locked on-chain with hard USDC caps and expiry. Bounded blast radius for autonomous agents.",
                    color: "text-violet-400 bg-violet-500/15",
                  },
                  {
                    icon: Coins,
                    tag: "Frontier #1",
                    title: "Global Money & Regional Data",
                    desc: "Monetize exclusive Global South data—Lagos parallel FX, NIP bank routing, agri-weather—globally in USDC without Stripe.",
                    color: "text-emerald-400 bg-emerald-500/15",
                  },
                ].map((f) => (
                  <div key={f.title} className={`relative overflow-hidden rounded-3xl p-7 ${cardClass}`}>
                    <div className="animate-scan pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-sky-400/10 to-transparent" />
                    <div className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl ${f.color}`}>
                      <f.icon className="h-5 w-5" />
                    </div>
                    <div className="mt-4 font-mono text-xs font-bold text-sky-400">{f.tag}</div>
                    <h3 className="mt-1 font-display text-2xl font-bold">{f.title}</h3>
                    <p className={`mt-2.5 text-sm leading-relaxed ${mutedText}`}>{f.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== SLIDE 4: DUAL-MODE ARCHITECTURE ==================== */}
          {slide === 3 && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="font-mono text-xs font-bold uppercase tracking-widest text-sky-400">
                    03 · Architecture
                  </span>
                  <h2 className="mt-2 font-display text-4xl font-bold tracking-tight sm:text-5xl">
                    Dual-Mode: Zero-Hop Speed + Zero-Code Setup.
                  </h2>
                </div>

                <div className={`inline-flex rounded-2xl p-1 ${subtleBox}`}>
                  <button
                    type="button"
                    onClick={() => setArchTab("proxy")}
                    className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                      archTab === "proxy"
                        ? "bg-sky-500 text-slate-950"
                        : `${mutedText} hover:text-white`
                    }`}
                  >
                    Mode B · Edge Proxy (Live)
                  </button>
                  <button
                    type="button"
                    onClick={() => setArchTab("direct")}
                    className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                      archTab === "direct"
                        ? "bg-sky-500 text-slate-950"
                        : `${mutedText} hover:text-white`
                    }`}
                  >
                    Mode A · 0ms Direct JWT
                  </button>
                </div>
              </div>

              {/* Animated Optical Pipeline */}
              <div className={`relative rounded-3xl p-8 ${cardClass}`}>
                <div className="relative grid items-center gap-5 md:grid-cols-4">
                  <svg
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-1/2 hidden h-10 w-full -translate-y-1/2 md:block"
                    viewBox="0 0 1000 40"
                    preserveAspectRatio="none"
                  >
                    <line
                      x1="80"
                      y1="20"
                      x2="920"
                      y2="20"
                      stroke="rgba(56,189,248,0.2)"
                      strokeWidth="2"
                      strokeDasharray="6 6"
                    />
                    <line
                      x1="80"
                      y1="20"
                      x2="920"
                      y2="20"
                      stroke="#38bdf8"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      className="animate-beam"
                    />
                  </svg>

                  {[
                    {
                      step: "01",
                      title: "Caller / AI Agent",
                      desc: "Holds scoped $1.00 sub-key (HTTP or MCP)",
                    },
                    {
                      step: "02",
                      title: archTab === "proxy" ? "ArcGate Edge Proxy" : "0ms Local JWT Check",
                      desc:
                        archTab === "proxy"
                          ? "Checks cap, injects private key, emits x402"
                          : "Creator verifies HS256 JWT offline in 0ms",
                    },
                    {
                      step: "03",
                      title: "Creator Origin",
                      desc:
                        archTab === "proxy"
                          ? "4-line gate OR wrapped API key (Alchemy)"
                          : "Zero proxy hop · full creator SLA",
                    },
                    {
                      step: "04",
                      title: "ArcGateVault.sol",
                      desc: "2xx-only settle · 95/5 split · 0.5s finality",
                    },
                  ].map((node) => (
                    <div
                      key={node.step}
                      className={`relative z-10 rounded-2xl p-5 ${
                        isDarkStage
                          ? "border border-white/15 bg-[#080F20]/95"
                          : "border border-blue-100 bg-white/95 shadow-sm"
                      }`}
                    >
                      <span className="font-mono text-xs font-bold text-sky-400">
                        {node.step}
                      </span>
                      <div className="mt-2 font-display text-lg font-bold">{node.title}</div>
                      <p className={`mt-1 text-xs leading-relaxed ${mutedText}`}>{node.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ==================== SLIDE 5: SMART CONTRACT & ARC STUDIO ==================== */}
          {slide === 4 && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="font-mono text-xs font-bold uppercase tracking-widest text-emerald-400">
                    04 · On-Chain Core (Built With Arc Studio)
                  </span>
                  <h2 className="mt-2 font-display text-4xl font-bold tracking-tight sm:text-5xl">
                    ArcGateVault.sol — 92 Foundry tests, 3 review rounds.
                  </h2>
                </div>
                <a
                  href={getExplorerAddressUrl(VAULT_ADDRESS)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-2 font-mono text-xs font-bold text-emerald-300 hover:bg-emerald-500/25"
                >
                  {VAULT_ADDRESS.slice(0, 10)}...{VAULT_ADDRESS.slice(-6)}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {[
                  {
                    title: "Per-Session Price Snapshot",
                    desc: "Locks pricePerCall at session creation (+ maxPricePerCall guard) so creators can never hike prices mid-session.",
                  },
                  {
                    title: "Isolated Per-Link Escrow",
                    desc: "Each mandate locks a strict USDC ceiling per tool—protecting creators from rug pulls and buyers from looping agents.",
                  },
                  {
                    title: "EOA + ERC-1271 Vouchers",
                    desc: "SignatureChecker supports both MetaMask EOAs and smart accounts / Circle Agent Wallets for EIP-712 cumulative vouchers.",
                  },
                  {
                    title: "Ownable2Step + SafeERC20",
                    desc: "Two-step ownership transfer with renounceOwnership disabled, CEI pattern, and ReentrancyGuard throughout.",
                  },
                  {
                    title: "Atomic 95% / 5% Split",
                    desc: "withdrawCreatorEarnings() atomically pays 95% USDC to the creator and 5% to the ArcGate Treasury in one tx.",
                  },
                  {
                    title: "Instant 0.5s Buyer Refunds",
                    desc: "Buyers reclaim 100% of unspent USDC anytime via refundSession() with Arc’s sub-second deterministic finality.",
                  },
                ].map((item) => (
                  <div key={item.title} className={`rounded-2xl p-5 ${cardClass}`}>
                    <div className="flex items-center gap-2 font-display text-base font-bold text-emerald-400">
                      <ShieldCheck className="h-4 w-4 shrink-0" />
                      {item.title}
                    </div>
                    <p className={`mt-2 text-xs leading-relaxed ${mutedText}`}>{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== SLIDE 6: BACKEND BREAKTHROUGHS ==================== */}
          {slide === 5 && (
            <div className="space-y-6">
              <div>
                <span className="font-mono text-xs font-bold uppercase tracking-widest text-sky-400">
                  05 · Engineering Decisions From Real Dogfooding
                </span>
                <h2 className="mt-2 font-display text-4xl font-bold tracking-tight sm:text-5xl">
                  Four real breakthroughs we built by breaking our own app.
                </h2>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                {[
                  {
                    num: "01",
                    title: "2-Step Origin-Lock & HTML Blocker",
                    desc: "Probe 1 fails closed if a URL responds 200 OK without auth. Probe 2 tests with the creator’s key, blocks HTML webpages, and supports Key-in-URL wrapping (proven live on Alchemy RPC!).",
                  },
                  {
                    num: "02",
                    title: "2xx-Only Billing Proven Live",
                    desc: "When an empty POST to Alchemy returned HTTP 400, ArcGate charged $0.00, preserved 100% of the buyer’s $1.00 ring, and emitted a signed non-billable receipt.",
                  },
                  {
                    num: "03",
                    title: "Self-Learning apiCatalog & Auto-Detect",
                    desc: "Callers shouldn't guess JSON-RPC payloads. POST /api/discover probes new URLs, indexes verified hosts into apiCatalog, and auto-fills working examples & action dropdowns.",
                  },
                  {
                    num: "04",
                    title: "Zero Lock-In Off-Ramp",
                    desc: "Want to make an API free/public again? Delete the 4-line gate and redeploy. Proven live on our standalone Vercel demo APIs.",
                  },
                ].map((b) => (
                  <div key={b.num} className={`rounded-3xl p-6 ${cardClass}`}>
                    <span className="font-mono text-xs font-bold text-sky-400">{b.num}</span>
                    <h3 className="mt-1.5 font-display text-xl font-bold">{b.title}</h3>
                    <p className={`mt-2 text-sm leading-relaxed ${mutedText}`}>{b.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== SLIDE 7: THE UX PIVOT ==================== */}
          {slide === 6 && (
            <div className="space-y-7">
              <div>
                <span className="font-mono text-xs font-bold uppercase tracking-widest text-violet-400">
                  06 · Product Craft ("Less Is More")
                </span>
                <h2 className="mt-2 font-display text-4xl font-bold tracking-tight sm:text-5xl">
                  Built for humans first, not just smart-contract engineers.
                </h2>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div className={`rounded-3xl p-7 ${cardClass}`}>
                  <div className="font-mono text-xs font-bold uppercase text-rose-400">
                    What We Cut Out
                  </div>
                  <ul className={`mt-4 space-y-3 text-sm ${mutedText}`}>
                    <li>✕ Intimidating dark jargon (&ldquo;Mint Bounded Mandate&rdquo;)</li>
                    <li>✕ Raw JSON walls dumped on non-technical callers</li>
                    <li>✕ Demo links leaking into connected user wallets</li>
                    <li>✕ Hanging MetaMask prompts on $0.00 gas balances</li>
                  </ul>
                </div>

                <div className={`rounded-3xl border border-sky-400/35 p-7 ${cardClass}`}>
                  <div className="font-mono text-xs font-bold uppercase text-emerald-400">
                    What We Shipped Instead
                  </div>
                  <ul className="mt-4 space-y-3 text-sm">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      Bright full-screen 3-page journey (/ , /create , /try)
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      Strict Demo Sandbox vs. Personal Wallet isolation
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      Built-in Circle Faucet + live animated -$1.00 / +$0.99 deltas
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      Human-readable metric cards &amp; 1-click AI Agent modal
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* ==================== SLIDE 8: LIVE DEMO LAUNCHPAD ==================== */}
          {slide === 7 && (
            <div className="space-y-6">
              <div>
                <span className="font-mono text-xs font-bold uppercase tracking-widest text-emerald-400">
                  07 · Live Production Demo
                </span>
                <h2 className="mt-2 font-display text-4xl font-bold tracking-tight sm:text-5xl">
                  Everything is live on the public internet right now.
                </h2>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {[
                  {
                    step: "Step 1 · Verify Origin Lock",
                    title: "Direct Call Blocked (401)",
                    desc: "Open our standalone Vercel Weather API directly — returns 401 Locked without ArcGate.",
                    href: "https://arcgate-demo-agri-weather.vercel.app/api/weather",
                    external: true,
                    cta: "Open Live API",
                  },
                  {
                    step: "Step 2 · Creator Flow",
                    title: "Generate Paid Link & Test Before/After",
                    desc: "Paste the locked API or Alchemy RPC on /create, run 2-step check, and test Without vs. With ArcGate.",
                    href: "/create",
                    external: false,
                    cta: "Open /create",
                  },
                  {
                    step: "Step 3 · Buyer & MCP Flow",
                    title: "Fund $1.00, Pay $0.01 & Refund",
                    desc: "Watch live Arc Testnet USDC debit, call via HTTP or MCP AI Assistant, then instant-refund unused funds.",
                    href: "/try",
                    external: false,
                    cta: "Open /try",
                  },
                  {
                    step: "Step 4 · Developer Docs",
                    title: "2-Minute Integration Guide",
                    desc: "Copy-paste 4-line gates for Next.js, Vercel JS, Express, and FastAPI—or delete them to go public again.",
                    href: "/docs",
                    external: false,
                    cta: "Open /docs",
                  },
                ].map((d) => (
                  <div
                    key={d.step}
                    className={`flex flex-col justify-between rounded-3xl p-6 ${cardClass}`}
                  >
                    <div>
                      <span className="font-mono text-xs font-bold text-sky-400">
                        {d.step}
                      </span>
                      <h3 className="mt-1.5 font-display text-xl font-bold">{d.title}</h3>
                      <p className={`mt-2 text-xs leading-relaxed ${mutedText}`}>{d.desc}</p>
                    </div>
                    <div className="mt-5">
                      {d.external ? (
                        <a
                          href={d.href}
                          target="_blank"
                          rel="noreferrer"
                          className="btn-prism inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
                        >
                          <Play className="h-3.5 w-3.5" />
                          {d.cta}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <Link
                          href={d.href}
                          target="_blank"
                          className="btn-prism inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
                        >
                          <Play className="h-3.5 w-3.5" />
                          {d.cta}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== SLIDE 9: ROADMAP & VISION ==================== */}
          {slide === 8 && (
            <div className="space-y-7 text-center">
              <div>
                <span className="font-mono text-xs font-bold uppercase tracking-widest text-sky-400">
                  08 · Business Model &amp; What’s Next
                </span>
                <h2 className="mt-2 font-display text-4xl font-bold tracking-tight sm:text-6xl">
                  The payment rail for fractional AI &amp; global APIs.
                </h2>
              </div>

              <div className="mx-auto grid max-w-5xl gap-4 text-left md:grid-cols-3">
                <div className={`rounded-3xl p-6 ${cardClass}`}>
                  <Zap className="h-5 w-5 text-sky-400" />
                  <div className="mt-3 font-mono text-xs font-bold text-sky-400">Phase 1 · Q1 2027</div>
                  <h3 className="mt-1 font-display text-lg font-bold">
                    Cross-Chain Circle Gateway
                  </h3>
                  <p className={`mt-1.5 text-xs leading-relaxed ${mutedText}`}>
                    &lt;500ms USDC top-ups from Base, Arbitrum, Solana &amp; ETH + 1-line
                    Next/Express/FastAPI SDKs + autonomous Circle Agent Wallets.
                  </p>
                </div>

                <div className={`rounded-3xl p-6 ${cardClass}`}>
                  <Cpu className="h-5 w-5 text-violet-400" />
                  <div className="mt-3 font-mono text-xs font-bold text-violet-400">Phase 2 · Q2 2027</div>
                  <h3 className="mt-1 font-display text-lg font-bold">
                    Variable Token &amp; LLM Metering
                  </h3>
                  <p className={`mt-1.5 text-xs leading-relaxed ${mutedText}`}>
                    Pre-auth ceiling + exact post-call token billing &amp; SSE streaming—
                    unlocking pay-per-prompt Claude, LLM &amp; GPU access without subscriptions.
                  </p>
                </div>

                <div className={`rounded-3xl p-6 ${cardClass}`}>
                  <Network className="h-5 w-5 text-emerald-400" />
                  <div className="mt-3 font-mono text-xs font-bold text-emerald-400">Revenue &amp; Scale</div>
                  <h3 className="mt-1 font-display text-lg font-bold">
                    5% Protocol Split + Pro SaaS
                  </h3>
                  <p className={`mt-1.5 text-xs leading-relaxed ${mutedText}`}>
                    Atomic 5% on-chain fee in Solidity + $15–$29/mo Pro teams tier,
                    scaling to Arc Mainnet &amp; autonomous Agent-to-Agent commerce.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link
                  href="/roadmap"
                  className="btn-prism inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-semibold"
                >
                  <Layers className="h-4 w-4" />
                  Explore Interactive Roadmap
                </Link>
                <a
                  href="https://www.figma.com/board/fIjD3QYDiKaqb54VhBkS2z"
                  target="_blank"
                  rel="noreferrer"
                  className={`inline-flex items-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-semibold transition ${subtleBox}`}
                >
                  Open FigJam Board
                  <ExternalLink className="h-4 w-4" />
                </a>
                <Link
                  href="/create"
                  className={`inline-flex items-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-semibold transition ${subtleBox}`}
                >
                  Try ArcGate Live
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* PRESENTER SPEAKER NOTES DRAWER (Toggle with N) */}
      {showNotes && (
        <div className="relative z-30 mx-auto mb-2 w-full max-w-4xl px-6">
          <div className="animate-pop rounded-2xl border border-sky-400/30 bg-slate-900/95 px-5 py-3 text-xs leading-relaxed text-sky-100 shadow-2xl backdrop-blur-xl">
            <span className="mr-2 font-mono font-bold uppercase text-sky-400">
              Speaker Cue:
            </span>
            {SPEAKER_NOTES[slide]}
          </div>
        </div>
      )}

      {/* BOTTOM NAVIGATION & PROGRESS SCRUBBER */}
      <footer className="relative z-30 flex items-center justify-between gap-4 px-6 py-4 sm:px-10">
        <div className="flex items-center gap-1.5">
          {Array.from({ length: TOTAL_SLIDES }).map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                setDir(i > slide ? "next" : "prev");
                setSlide(i);
              }}
              aria-label={`Go to slide ${i + 1}`}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === slide
                  ? "w-8 bg-sky-400 shadow-[0_0_12px_rgba(56,189,248,0.8)]"
                  : isDarkStage
                  ? "w-2 bg-white/20 hover:bg-white/40"
                  : "w-2 bg-slate-300 hover:bg-slate-400"
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={slide === 0}
            onClick={goPrev}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition disabled:opacity-30 ${subtleBox}`}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Prev
          </button>
          <button
            type="button"
            disabled={slide === TOTAL_SLIDES - 1}
            onClick={goNext}
            className="btn-prism inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-semibold disabled:opacity-35"
          >
            Next
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </footer>
    </div>
  );
}
