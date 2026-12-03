import { ARCGATE_VAULT_ADDRESS, ARC_TESTNET_CHAIN_ID } from "@arcgate/shared";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">ArcGate</h1>
      <p className="mt-2 text-zinc-400">
        Pay-per-call USDC monetization &amp; MCP tool gateway on Arc Testnet (Chain{" "}
        {ARC_TESTNET_CHAIN_ID}).
      </p>
      <p className="mt-4 font-mono text-xs text-emerald-400">
        ArcGateVault: {ARCGATE_VAULT_ADDRESS}
      </p>
    </main>
  );
}
