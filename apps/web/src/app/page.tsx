"use client";

import { useCallback, useState } from "react";
import useSWR from "swr";
import { ArrowDownLeft, ArrowUpRight, Blocks, CircleHelp, ExternalLink, LayoutDashboard, PanelLeft, ShieldCheck, Wallet, X } from "lucide-react";
import { ARC_TESTNET_CHAIN_ID, formatUsdc, type CallReceipt, type EndpointRecord, type SessionMandate } from "@arcgate/shared";
import { BuyerAgentPanel } from "@/components/BuyerAgentPanel";
import { CreatorPanel } from "@/components/CreatorPanel";
import { Overview } from "@/components/Overview";
import { GATEWAY_URL, VAULT_ADDRESS, connectBrowserWallet, fetchWalletBalances, getExplorerAddressUrl } from "@/lib/arc";

type View = "overview" | "buyer" | "creator";
const nav = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "buyer", label: "Agent playground", icon: Blocks },
  { id: "creator", label: "Creator studio", icon: ArrowUpRight },
] as const;

export default function HomePage() {
  const [view, setView] = useState<View>("overview");
  const [menuOpen, setMenuOpen] = useState(false);
  const [walletAddress, setWalletAddress] = useState<`0x${string}` | null>(null);
  const [usdcBalance, setUsdcBalance] = useState<bigint>(0n);
  const [creatorEarnings, setCreatorEarnings] = useState<bigint>(0n);
  const [walletErr, setWalletErr] = useState<string | null>(null);
  const { data, error, mutate } = useSWR("gateway-overview", async () => {
    const responses = await Promise.all([
      fetch(`${GATEWAY_URL}/api/endpoints`), fetch(`${GATEWAY_URL}/api/sessions`), fetch(`${GATEWAY_URL}/api/receipts`),
    ]);
    if (responses.some((response) => !response.ok)) throw new Error("Gateway unavailable");
    const [ep, sess, rcpt] = await Promise.all(responses.map((response) => response.json()));
    return { endpoints: ep.endpoints as Omit<EndpointRecord, "originSecret">[], sessions: sess.sessions as SessionMandate[], receipts: rcpt.receipts as CallReceipt[] };
  }, { refreshInterval: 30000 });
  const endpoints = data?.endpoints ?? [];
  const sessions = data?.sessions ?? [];
  const receipts = data?.receipts ?? [];
  const gatewayOnline = !!data && !error;
  const refreshData = useCallback(async () => {
    await mutate();
    if (walletAddress) {
      const bal = await fetchWalletBalances(walletAddress);
      setUsdcBalance(bal.usdcBalance); setCreatorEarnings(bal.creatorEarnings);
    }
  }, [mutate, walletAddress]);

  async function handleConnect() {
    setWalletErr(null);
    try {
      const address = await connectBrowserWallet();
      setWalletAddress(address);
      const bal = await fetchWalletBalances(address);
      setUsdcBalance(bal.usdcBalance); setCreatorEarnings(bal.creatorEarnings);
    } catch (err) { setWalletErr(err instanceof Error ? err.message : "Wallet connection failed"); }
  }
  function navigate(next: View) { setView(next); setMenuOpen(false); }
  const title = view === "overview" ? "Overview" : view === "buyer" ? "Agent playground" : "Creator studio";

  return (
    <div className="app-shell font-sans">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand"><span className="brand-mark"><span /></span><span>arcgate<span className="brand-dot">.</span></span><button className="mobile-close" aria-label="Close navigation" onClick={() => setMenuOpen(false)}><X size={19} /></button></div>
        <div className="workspace-label">WORKSPACE</div>
        <div className="workspace-switch"><span className="workspace-icon">A</span><span><strong>ArcGate</strong><small>Testnet workspace</small></span><span className="workspace-chevron">⌄</span></div>
        <div className="nav-label">GENERAL</div>
        <nav aria-label="Main navigation" className="side-nav">
          {nav.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => navigate(id)} className={`nav-item ${view === id ? "nav-active" : ""}`} aria-current={view === id ? "page" : undefined}><Icon size={18} /><span>{label}</span>{view === id && <span className="nav-indicator" />}</button>)}
        </nav>
        <div className="nav-label resources-label">RESOURCES</div>
        <a className="nav-item" href="https://github.com/Iamdevair/ArcGate" target="_blank" rel="noreferrer"><CircleHelp size={18} /><span>Documentation</span><ExternalLink size={14} className="nav-external" /></a>
        <div className="sidebar-bottom"><div className="network-card"><span className="network-symbol">◈</span><div><strong>Arc Testnet</strong><small>Chain ID {ARC_TESTNET_CHAIN_ID}</small></div><span className="network-dot" /></div><p>Built for the agent economy <span>↗</span></p></div>
      </aside>
      {menuOpen && <button className="mobile-overlay" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
      <div className="app-main">
        <header className="topbar"><div className="topbar-left"><button className="menu-button" aria-label="Open navigation" onClick={() => setMenuOpen(true)}><PanelLeft size={20} /></button><span className="topbar-muted">Workspace</span><span className="topbar-slash">/</span><strong>{title}</strong></div><div className="topbar-actions"><span className="testnet-badge"><span /> Arc Testnet</span><button className="wallet-button" onClick={handleConnect}><Wallet size={16} />{walletAddress ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)} · $${formatUsdc(usdcBalance)}` : "Connect wallet"}</button></div></header>
        <main className="content-wrap">
          {walletErr && <div className="notice" role="alert">{walletErr}</div>}
          {!gatewayOnline && <div className="notice" role="status">Gateway is unavailable. Live endpoint and session data will appear when it is connected.</div>}
          {view === "overview" ? <Overview endpoints={endpoints} sessions={sessions} receipts={receipts} gatewayOnline={gatewayOnline} onNavigate={navigate} /> : <>
            <div className="page-heading"><div><div className="eyebrow"><span /> WORKSPACE / {view === "buyer" ? "BUILD" : "PUBLISH"}</div><h1>{title}</h1><p>{view === "buyer" ? "Give your agents access to the tools they need, with spending limits you control." : "Protect, publish, and monetize your API endpoints on Arc."}</p></div><a className="vault-link" href={getExplorerAddressUrl(VAULT_ADDRESS)} target="_blank" rel="noreferrer"><ShieldCheck size={16} /> View vault <ExternalLink size={14} /></a></div>
            {view === "buyer" ? <BuyerAgentPanel walletAddress={walletAddress} endpoints={endpoints} sessions={sessions} receipts={receipts} onRefresh={refreshData} /> : <CreatorPanel walletAddress={walletAddress} creatorEarnings={creatorEarnings} endpoints={endpoints} onRefresh={refreshData} />}
          </>}
          <footer className="app-footer"><span>© {new Date().getFullYear()} ArcGate <span className="footer-separator">·</span> Infrastructure for autonomous commerce</span><a href={getExplorerAddressUrl(VAULT_ADDRESS)} target="_blank" rel="noreferrer">Arc Testnet explorer <ArrowDownLeft size={13} /></a></footer>
        </main>
      </div>
    </div>
  );
}
