"use client";

import { useState } from "react";
import { Bot, CheckCircle2, Cpu, Database, RotateCcw, Sparkles, Zap } from "lucide-react";
import { MirrorCard } from "./MirrorCard";

interface SimLog {
  id: number;
  label: string;
  status: number;
  cost: string;
  creatorDelta: string;
  treasuryDelta: string;
}

export function HeroSettlementPrism() {
  const [remaining, setRemaining] = useState(1.0);
  const [creatorEarned, setCreatorEarned] = useState(0);
  const [treasuryEarned, setTreasuryEarned] = useState(0);
  const [calls, setCalls] = useState(0);
  const [pulseState, setPulseState] = useState<"idle" | "200" | "500" | "refund">("idle");
  const [logs, setLogs] = useState<SimLog[]>([
    {
      id: 0,
      label: "USDC-NGN P2P Quote (MCP)",
      status: 200,
      cost: "$0.0100",
      creatorDelta: "+$0.0095",
      treasuryDelta: "+$0.0005",
    },
  ]);

  function triggerCall(isError = false) {
    if (!isError && remaining < 0.01) return;
    setPulseState(isError ? "500" : "200");
    setTimeout(() => setPulseState("idle"), 900);

    if (isError) {
      setLogs((prev) => [
        {
          id: Date.now(),
          label: "Upstream Timeout (500)",
          status: 500,
          cost: "$0.0000",
          creatorDelta: "$0.0000",
          treasuryDelta: "$0.0000",
        },
        ...prev.slice(0, 2),
      ]);
      return;
    }

    setRemaining((r) => Math.max(0, Number((r - 0.01).toFixed(4))));
    setCreatorEarned((c) => Number((c + 0.0095).toFixed(4)));
    setTreasuryEarned((t) => Number((t + 0.0005).toFixed(4)));
    setCalls((n) => n + 1);
    setLogs((prev) => [
      {
        id: Date.now(),
        label: calls % 2 === 0 ? "USDC-NGN Liquidity (MCP)" : "USDC-KES Corridor (Proxy)",
        status: 200,
        cost: "$0.0100",
        creatorDelta: "+$0.0095",
        treasuryDelta: "+$0.0005",
      },
      ...prev.slice(0, 2),
    ]);
  }

  function triggerRefund() {
    setPulseState("refund");
    setTimeout(() => setPulseState("idle"), 900);
    setRemaining(1.0);
    setCalls(0);
    setCreatorEarned(0);
    setTreasuryEarned(0);
    setLogs([
      {
        id: Date.now(),
        label: "Mandate Reset & Refunded (0.5s)",
        status: 200,
        cost: "$0.0000",
        creatorDelta: "$0.0000",
        treasuryDelta: "$0.0000",
      },
    ]);
  }

  const spentPct = Math.min(100, ((1.0 - remaining) / 1.0) * 100);

  return (
    <div className="relative mx-auto w-full max-w-4xl">
      {/* Main Mirror Prism Card */}
      <MirrorCard tilt className="p-6 sm:p-8" glowColor="rgba(56, 189, 248, 0.22)">
        {/* Top telemetry bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-sky-400" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-sky-400" />
            </span>
            <span className="text-sm font-medium text-white">
              Live Settlement Simulator
            </span>
          </div>
          <div className="flex items-center gap-3 font-mono text-xs text-slate-400">
            <span>Finality: ~0.5s</span>
            <span className="text-white/20">/</span>
            <span className="text-sky-300">Split: 95% / 5%</span>
          </div>
        </div>

        {/* Animated 3-Node Optical Pipeline */}
        <div className="relative mt-6 grid items-center gap-4 md:grid-cols-3">
          {/* Connecting SVG light beam on desktop */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 hidden h-10 w-full -translate-y-1/2 md:block"
            viewBox="0 0 800 40"
            preserveAspectRatio="none"
          >
            <line
              x1="120"
              y1="20"
              x2="680"
              y2="20"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="1.5"
            />
            <line
              x1="120"
              y1="20"
              x2="680"
              y2="20"
              stroke={pulseState === "500" ? "#fbbf24" : "#38bdf8"}
              strokeWidth="2.5"
              strokeLinecap="round"
              className="animate-beam"
            />
          </svg>

          {/* Node 1: AI Agent Mandate */}
          <div className="relative z-10 rounded-xl border border-white/10 bg-[#070B14]/90 p-4 backdrop-blur-md transition duration-300 hover:border-sky-400/40">
            <div className="flex items-center justify-between">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-500/15 text-sky-300 ring-1 ring-sky-400/30">
                <Bot className="h-4 w-4" />
              </div>
              <span className="font-mono text-xs text-slate-400">Mandate Cap</span>
            </div>
            <div className="mt-3 font-display text-2xl font-semibold text-white">
              ${remaining.toFixed(2)}
              <span className="ml-1 text-xs font-normal text-slate-400">USDC left</span>
            </div>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full bg-gradient-to-r from-sky-400 via-blue-400 to-cyan-200 transition-all duration-500"
                style={{ width: `${Math.max(4, 100 - spentPct)}%` }}
              />
            </div>
          </div>

          {/* Node 2: ArcGate Mirror Prism */}
          <div
            className={`relative z-10 rounded-xl border p-4 backdrop-blur-md transition-all duration-300 ${
              pulseState === "200"
                ? "border-sky-400/70 bg-sky-500/15 shadow-[0_0_35px_-5px_rgba(56,189,248,0.55)]"
                : pulseState === "500"
                ? "border-amber-400/70 bg-amber-500/15 shadow-[0_0_35px_-5px_rgba(251,191,36,0.45)]"
                : "border-white/15 bg-white/[0.05]"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white ring-1 ring-white/25">
                <Cpu className="h-4 w-4" />
              </div>
              <span className="font-mono text-xs text-sky-300">
                {pulseState === "500" ? "5xx = $0.00" : "0ms Verify"}
              </span>
            </div>
            <div className="mt-3 font-display text-base font-semibold text-white">
              ArcGate Prism
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Scoped JWT · x402 · 2xx-Only
            </p>
          </div>

          {/* Node 3: Arc Vault 95/5 Settlement */}
          <div className="relative z-10 rounded-xl border border-white/10 bg-[#070B14]/90 p-4 backdrop-blur-md transition duration-300 hover:border-sky-400/40">
            <div className="flex items-center justify-between">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/15 text-blue-300 ring-1 ring-blue-400/30">
                <Database className="h-4 w-4" />
              </div>
              <span className="font-mono text-xs text-slate-400">Arc Vault</span>
            </div>
            <div className="mt-3 flex items-baseline justify-between font-mono text-xs">
              <span className="text-slate-400">Creator 95%</span>
              <span className="text-sm font-semibold text-white">
                ${creatorEarned.toFixed(4)}
              </span>
            </div>
            <div className="mt-1 flex items-baseline justify-between font-mono text-xs">
              <span className="text-slate-400">Treasury 5%</span>
              <span className="text-sky-300">${treasuryEarned.toFixed(4)}</span>
            </div>
          </div>
        </div>

        {/* Interactive Controls + Live Receipt Ticker */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => triggerCall(false)}
              className="btn-mirror-primary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold"
            >
              <Zap className="h-3.5 w-3.5" />
              Simulate $0.01 Call (200)
            </button>
            <button
              type="button"
              onClick={() => triggerCall(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-amber-400/50 hover:bg-amber-400/10 hover:text-amber-200"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Test 500 Error ($0.00)
            </button>
            <button
              type="button"
              onClick={triggerRefund}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-transparent px-3 py-2 text-xs text-slate-400 transition hover:border-white/25 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Refund
            </button>
          </div>

          <div className="flex items-center gap-2 font-mono text-[11px] text-slate-300">
            <CheckCircle2 className="h-3.5 w-3.5 text-sky-400" />
            <span>{logs[0]?.label}</span>
            <span className={logs[0]?.status === 200 ? "text-sky-300" : "text-amber-300"}>
              {logs[0]?.cost}
            </span>
          </div>
        </div>
      </MirrorCard>

      {/* Architectural Floor Mirror Reflection */}
      <div
        aria-hidden="true"
        className="mirror-reflection mx-auto mt-1 h-16 w-[96%] overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-b from-sky-400/15 via-white/5 to-transparent"
      />
    </div>
  );
}
