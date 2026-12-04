"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Lock,
  ShieldAlert,
  Wallet,
} from "lucide-react";
import {
  ARCGATE_TREASURY_ADDRESS,
  formatUsdc,
  parseUsdc,
  type EndpointRecord,
  type HttpMethod,
  type PreflightResult,
} from "@arcgate/shared";
import {
  GATEWAY_URL,
  DEMO_ORIGIN_URL,
  getExplorerTxUrl,
  registerEndpointOnChain,
  withdrawCreatorEarningsOnChain,
} from "@/lib/arc";

interface CreatorPanelProps {
  walletAddress: `0x${string}` | null;
  creatorEarnings: bigint;
  endpoints: Omit<EndpointRecord, "originSecret">[];
  onRefresh: () => Promise<void>;
}

export function CreatorPanel({
  walletAddress,
  creatorEarnings,
  endpoints,
  onRefresh,
}: CreatorPanelProps) {
  const [slug, setSlug] = useState("lagos-p2p-fx");
  const [name, setName] = useState("Lagos P2P Liquidity Feed");
  const [originUrl, setOriginUrl] = useState(`${DEMO_ORIGIN_URL}/mock-origin/fx-rates`);
  const [method, setMethod] = useState<HttpMethod>("GET");
  const [priceUsd, setPriceUsd] = useState("0.01");
  const [preflight, setPreflight] = useState<PreflightResult | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function runPreflight() {
    setBusy(true);
    setStatusMsg(null);
    try {
      const res = await fetch(`${GATEWAY_URL}/api/preflight`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ originUrl, method }),
      });
      const data = (await res.json()) as PreflightResult;
      setPreflight(data);
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : "Preflight request failed");
    } finally {
      setBusy(false);
    }
  }

  async function handleRegister(alsoOnChain: boolean) {
    setBusy(true);
    setStatusMsg(null);
    setTxHash(null);
    try {
      const priceRaw = parseUsdc(priceUsd).toString();
      const res = await fetch(`${GATEWAY_URL}/api/endpoints`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          slug: slug.trim(),
          name: name.trim(),
          creator: walletAddress ?? ARCGATE_TREASURY_ADDRESS,
          originUrl: originUrl.trim(),
          method,
          pricePerCallUsdc: priceRaw,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        preflight?: PreflightResult;
        endpoint?: Omit<EndpointRecord, "originSecret">;
      };
      if (data.preflight) setPreflight(data.preflight);
      if (!res.ok || !data.endpoint) {
        setStatusMsg(data.error ?? "Activation blocked");
        return;
      }

      if (alsoOnChain && walletAddress) {
        const hash = await registerEndpointOnChain({
          account: walletAddress,
          endpointId: data.endpoint.endpointId,
          pricePerCall: BigInt(priceRaw),
        });
        setTxHash(hash);
        setStatusMsg(`Registered '${data.endpoint.slug}' on Gateway & ArcGateVault!`);
      } else {
        setStatusMsg(`Registered '${data.endpoint.slug}' on ArcGate Gateway (Origin-Lock verified).`);
      }
      await onRefresh();
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setBusy(false);
    }
  }

  async function handleWithdraw() {
    if (!walletAddress) return;
    setBusy(true);
    setStatusMsg(null);
    setTxHash(null);
    try {
      const hash = await withdrawCreatorEarningsOnChain(walletAddress);
      setTxHash(hash);
      setStatusMsg("95% Creator / 5% Treasury USDC split settled on Arc Testnet!");
      await onRefresh();
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : "Withdrawal failed");
    } finally {
      setBusy(false);
    }
  }

  const feeRaw = (creatorEarnings * 500n) / 10_000n;
  const payoutRaw = creatorEarnings - feeRaw;

  return (
    <div className="space-y-6">
      {/* Endpoint Registration + Origin-Lock Preflight */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
              <Lock className="h-4 w-4 text-emerald-400" />
              Register Protected Endpoint
            </h2>
            <p className="text-xs text-zinc-400">
              Origin-Lock automatically probes your URL without{" "}
              <code className="text-zinc-300">x-arcgate-secret</code> and blocks activation on{" "}
              <code className="text-zinc-300">200 OK</code>.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => {
                setSlug("lagos-p2p-fx");
                setName("Lagos P2P Liquidity Feed");
                setOriginUrl(`${DEMO_ORIGIN_URL}/mock-origin/fx-rates`);
                setPreflight(null);
              }}
              className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-emerald-300 hover:bg-emerald-500/20"
            >
              Preset: Locked FX (401)
            </button>
            <button
              type="button"
              onClick={() => {
                setSlug("exposed-origin");
                setName("Unprotected Origin Test");
                setOriginUrl(`${DEMO_ORIGIN_URL}/mock-origin/unprotected`);
                setPreflight(null);
              }}
              className="rounded-md border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-rose-300 hover:bg-rose-500/20"
            >
              Preset: Unprotected (200)
            </button>
            <button
              type="button"
              onClick={() => {
                setSlug("flaky-origin-500");
                setName("Flaky 500 Origin ($0 Billing)");
                setOriginUrl(`${DEMO_ORIGIN_URL}/mock-origin/error-500`);
                setPreflight(null);
              }}
              className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-amber-300 hover:bg-amber-500/20"
            >
              Preset: 500 Error Route
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="block text-xs text-zinc-400">
            Endpoint Slug
            <input
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white"
            />
          </label>
          <label className="block text-xs text-zinc-400">
            Display Name
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white"
            />
          </label>
          <label className="block text-xs text-zinc-400 sm:col-span-2">
            Creator Origin URL
            <input
              value={originUrl}
              onChange={(e) => setOriginUrl(e.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 font-mono text-xs text-white"
            />
          </label>
          <label className="block text-xs text-zinc-400">
            HTTP Method
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value as HttpMethod)}
              className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white"
            >
              <option value="GET">GET</option>
              <option value="POST">POST</option>
            </select>
          </label>
          <label className="block text-xs text-zinc-400">
            Price per 2xx Call (USDC)
            <input
              value={priceUsd}
              onChange={(e) => setPriceUsd(e.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 font-mono text-sm text-white"
            />
          </label>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={runPreflight}
            className="rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2 text-sm font-medium text-zinc-100 hover:bg-zinc-700 disabled:opacity-50"
          >
            Run Origin-Lock Check
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => handleRegister(false)}
            className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-emerald-400 disabled:opacity-50"
          >
            Activate on Gateway
          </button>
          {walletAddress && (
            <button
              type="button"
              disabled={busy}
              onClick={() => handleRegister(true)}
              className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-sky-400 disabled:opacity-50"
            >
              Activate + Register On-Chain
            </button>
          )}
        </div>

        {preflight && (
          <div
            className={`mt-4 flex items-start gap-2.5 rounded-lg border p-3 text-xs ${
              preflight.status === "passed"
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
                : preflight.status === "blocked"
                ? "border-rose-500/40 bg-rose-500/10 text-rose-200"
                : "border-amber-500/40 bg-amber-500/10 text-amber-200"
            }`}
          >
            {preflight.status === "passed" ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            ) : preflight.status === "blocked" ? (
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            ) : (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            )}
            <div>
              <div className="font-semibold uppercase tracking-wide">
                Origin-Lock {preflight.status} (HTTP {preflight.httpStatus ?? "ERR"})
              </div>
              <p className="mt-0.5 opacity-90">{preflight.reason}</p>
            </div>
          </div>
        )}

        {statusMsg && (
          <div className="mt-3 text-xs text-zinc-300">
            {statusMsg}{" "}
            {txHash && (
              <a
                href={getExplorerTxUrl(txHash)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-emerald-400 underline"
              >
                View Arc Tx <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        )}
      </section>

      {/* Creator Earnings + 95/5 Split Payout */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="flex items-center gap-2 text-base font-semibold text-white">
              <Wallet className="h-4 w-4 text-sky-400" />
              Creator Vault &amp; Atomic 95/5 Split
            </h3>
            <p className="mt-1 text-xs text-zinc-400">
              Withdrawing from <code className="text-zinc-300">ArcGateVault.sol</code>{" "}
              atomically splits <strong>95% Creator</strong> / <strong>5% Treasury</strong>{" "}
              in USDC with ~0.5s finality.
            </p>
          </div>
          <button
            type="button"
            disabled={!walletAddress || creatorEarnings === 0n || busy}
            onClick={handleWithdraw}
            className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Withdraw 95/5 Split
          </button>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-3">
            <div className="text-[11px] text-zinc-400">Settled Balance</div>
            <div className="mt-1 font-mono text-lg font-semibold text-white">
              ${formatUsdc(creatorEarnings)}
            </div>
          </div>
          <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-3">
            <div className="text-[11px] text-zinc-400">Creator Payout (95%)</div>
            <div className="mt-1 font-mono text-lg font-semibold text-emerald-400">
              ${formatUsdc(payoutRaw)}
            </div>
          </div>
          <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-3">
            <div className="text-[11px] text-zinc-400">ArcGate Treasury (5%)</div>
            <div className="mt-1 font-mono text-lg font-semibold text-sky-400">
              ${formatUsdc(feeRaw)}
            </div>
          </div>
        </div>
      </section>

      {/* Active Endpoints + Manifests */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-6">
        <h3 className="text-base font-semibold text-white">
          Active Endpoints &amp; Auto-Generated Manifests ({endpoints.length})
        </h3>
        <div className="mt-3 space-y-2.5">
          {endpoints.map((ep) => (
            <div
              key={ep.slug}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-800 bg-zinc-950 p-3.5"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-semibold text-emerald-400">
                    /p/{ep.slug}
                  </span>
                  <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] font-medium text-zinc-300">
                    ${formatUsdc(ep.pricePerCallUsdc)} USDC/call
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-zinc-400">{ep.name}</p>
              </div>
              <div className="flex gap-2 text-xs">
                <a
                  href={`${GATEWAY_URL}/api/endpoints/${ep.slug}/mcp-manifest.json`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded border border-zinc-700 px-2.5 py-1 text-zinc-200 hover:bg-zinc-800"
                >
                  MCP Manifest <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href={`${GATEWAY_URL}/api/endpoints/${ep.slug}/openapi.json`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded border border-zinc-700 px-2.5 py-1 text-zinc-200 hover:bg-zinc-800"
                >
                  OpenAPI <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
