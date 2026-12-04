"use client";

import { Activity, ArrowDownLeft, ArrowRight, ArrowUpRight, Blocks, CircleDollarSign, Globe2, LockKeyhole, Radio, ShieldCheck, Sparkles, Terminal, Zap } from "lucide-react";
import { formatUsdc, type CallReceipt, type EndpointRecord, type SessionMandate } from "@arcgate/shared";

type Props = {
  endpoints: Omit<EndpointRecord, "originSecret">[];
  sessions: SessionMandate[];
  receipts: CallReceipt[];
  gatewayOnline: boolean;
  onNavigate: (view: "buyer" | "creator") => void;
};

export function Overview({ endpoints, sessions, receipts, gatewayOnline, onNavigate }: Props) {
  const activeSessions = sessions.filter((session) => !session.closed).length;
  const totalSpent = receipts.reduce((sum, receipt) => sum + BigInt(receipt.costUsdc), 0n);
  return <>
    <div className="page-heading overview-heading"><div><div className="eyebrow"><span /> YOUR COMMAND CENTER</div><h1>Everything flows through here<span className="title-dot">.</span></h1><p>One gateway for your APIs, agents, and everything in between.</p></div><div className="live-status"><span /> {gatewayOnline ? "Gateway operational" : "Gateway offline"}</div></div>
    <div className="overview-grid">
      <section className="hero-card"><div className="hero-copy"><div className="hero-tag"><Sparkles size={14} /> BUILT FOR WHAT&apos;S NEXT</div><h2>Give your agents<br />the power to <em>do.</em></h2><p>Connect intelligent agents to real-world tools. Set the rules, control the spend, and let them get to work.</p><div className="hero-actions"><button className="primary-action" onClick={() => onNavigate("buyer")}>Open playground <ArrowRight size={16} /></button><button className="text-action" onClick={() => onNavigate("creator")}>Explore creator studio <ArrowUpRight size={15} /></button></div></div><div className="flow-art" aria-label="Agents connect through ArcGate to tools"><div className="flow-orbit orbit-one" /><div className="flow-orbit orbit-two" /><div className="flow-line flow-line-left" /><div className="flow-line flow-line-right" /><div className="flow-node flow-agent"><Blocks size={22} /><small>AGENT</small></div><div className="flow-center"><div className="flow-center-inner"><span className="brand-mark big"><span /></span></div><small>ARCGATE</small></div><div className="flow-node flow-api"><Terminal size={22} /><small>API</small></div><span className="flow-spark spark-one">✳</span><span className="flow-spark spark-two">✦</span></div></section>
      <section className="quick-card"><div className="card-top"><span className="section-kicker">GET STARTED</span><ArrowUpRight size={17} /></div><div className="quick-icon"><Zap size={21} /></div><h2>Ready to build?</h2><p>Go from idea to your first agent-powered call in a few simple steps.</p><button onClick={() => onNavigate("buyer")}>Launch playground <ArrowRight size={16} /></button><div className="quick-bottom"><span><span /> TESTNET READY</span><span>↗</span></div></section>
    </div>
    <div className="section-heading"><div><div className="eyebrow"><span /> THE BIG PICTURE</div><h2>Your workspace at a glance</h2></div><span className="section-note">Live gateway data</span></div>
    <section className="metrics-grid" aria-label="Workspace metrics">
      <div className="metric-card"><div className="metric-top"><span>Active endpoints</span><Globe2 size={17} /></div><strong>{gatewayOnline ? endpoints.filter((endpoint) => endpoint.active).length : "—"}</strong><div className="metric-foot"><span className="metric-chip">LIVE</span> Available tools</div></div>
      <div className="metric-card"><div className="metric-top"><span>Active mandates</span><ShieldCheck size={17} /></div><strong>{gatewayOnline ? activeSessions : "—"}</strong><div className="metric-foot">Agent spending permissions</div></div>
      <div className="metric-card"><div className="metric-top"><span>API calls</span><Activity size={17} /></div><strong>{gatewayOnline ? receipts.length : "—"}</strong><div className="metric-foot">Recorded gateway calls</div></div>
      <div className="metric-card"><div className="metric-top"><span>Recorded spend</span><CircleDollarSign size={17} /></div><strong>{gatewayOnline ? `$${formatUsdc(totalSpent)}` : "—"}</strong><div className="metric-foot">USDC across receipts</div></div>
    </section>
    <div className="lower-grid"><section className="data-card"><div className="data-header"><div><div className="eyebrow"><span /> DISCOVER</div><h2>Available endpoints</h2><p>Tools ready to connect to your agents.</p></div><button className="subtle-link" onClick={() => onNavigate("buyer")}>Explore tools <ArrowRight size={15} /></button></div><div className="endpoint-list">{!gatewayOnline ? <div className="empty-state">Connect the gateway to see available endpoints.</div> : endpoints.length === 0 ? <div className="empty-state">No endpoints yet. Register one in Creator Studio.</div> : endpoints.slice(0, 3).map((endpoint) => <div className="endpoint-row" key={endpoint.slug}><div className="endpoint-icon"><Globe2 size={19} /></div><div className="endpoint-info"><strong>{endpoint.name}</strong><span>/{endpoint.slug} <span className="row-dot">·</span> {endpoint.method}</span></div><div className="endpoint-price"><strong>${formatUsdc(endpoint.pricePerCallUsdc)}</strong><span>USDC / call</span></div><button className="row-arrow" aria-label={`Open ${endpoint.name} in playground`} onClick={() => onNavigate("buyer")}><ArrowUpRight size={17} /></button></div>)}</div></section>
      <section className="data-card activity-card"><div className="data-header"><div><div className="eyebrow"><span /> ACTIVITY</div><h2>Recent calls</h2><p>A look at your latest gateway activity.</p></div><Radio size={18} className="muted-icon" /></div>{receipts.length === 0 ? <div className="activity-empty"><div><ArrowDownLeft size={20} /></div><strong>No calls just yet</strong><p>Your agent activity will show up here once you make a call.</p><button onClick={() => onNavigate("buyer")}>Make your first call <ArrowRight size={14} /></button></div> : <div className="activity-list">{receipts.slice(0, 3).map((receipt) => <div className="activity-row" key={receipt.id}><span className="activity-icon"><Activity size={16} /></span><div><strong>{receipt.endpointSlug}</strong><small>{receipt.source} · HTTP {receipt.status}</small></div><span>${formatUsdc(receipt.costUsdc)}</span></div>)}</div>}</section></div>
    <div className="trust-strip"><div><LockKeyhole size={17} /><span>Protected by <strong>Origin-Lock</strong></span></div><div><ShieldCheck size={17} /><span>Bounded agent spending</span></div><div><Zap size={17} /><span>Built on Arc Testnet</span></div></div>
  </>;
}
