"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  Activity, AlertTriangle, ArrowRight, ArrowUpRight, Bell, Bot, Building2, CalendarDays, Check,
  ChevronRight, CircleHelp, Clock3, FileText, Fingerprint, Globe2, History,
  Instagram, Link2, LockKeyhole, LogOut, Mail, Menu, MessageCircle, PlayCircle,
  Radio, RefreshCw, Search, Settings, Shield, ShieldCheck, SlidersHorizontal, Smartphone, Sparkles, ChartNoAxesCombined, Send, MessageSquare, Workflow,
  Trash2, UserRound, Users, X, Zap
} from "lucide-react";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const auth = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }) : null;

type Connection = { id: string; provider: string; account_name: string; scopes?: string[]; status?: string; connected_at: string };
type Tab = "overview" | "connections" | "social" | "bot" | "activity" | "reports" | "business" | "settings";

const platforms = [
  { name: "Facebook Pages", provider: "meta", detail: "Authorize the Pages you manage using Meta's official sign-in.", icon: Users, status: "ready", mark: "f" },
  { name: "Instagram Professional", provider: "meta", detail: "For eligible Creator and Business profiles connected through Meta.", icon: Instagram, status: "ready", mark: "◎" },
  { name: "YouTube", provider: "google", detail: "Connect Google to identify your channel and approved read-only data.", icon: PlayCircle, status: "ready", mark: "▶" },
  { name: "WhatsApp Business", provider: "", detail: "Requires a Business Platform number, Meta app, webhooks and messaging permissions.", icon: MessageCircle, status: "setup", mark: "◉" },
  { name: "Telegram", provider: "", detail: "A private assistant bot channel. Bot deployment and webhook setup are required.", icon: SendIcon, status: "setup", mark: "➤" },
  { name: "TikTok", provider: "", detail: "Requires an approved TikTok developer app and Login Kit scopes.", icon: Smartphone, status: "setup", mark: "♪" },
  { name: "X", provider: "", detail: "Requires an X developer project and an eligible API access tier.", icon: MessageCircle, status: "setup", mark: "𝕏" },
  { name: "Threads", provider: "", detail: "Requires a Meta developer app configured for the Threads API.", icon: Globe2, status: "setup", mark: "@" },
];

function SendIcon(props: any) { return <ArrowUpRight {...props}/>; }

export default function PortalPage() {
  const [tab, setTab] = useState<Tab>("overview");
  const [token, setToken] = useState("");
  const [email, setEmail] = useState("");
  const [connections, setConnections] = useState<Connection[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [scans, setScans] = useState<any[]>([]);
  const [orgs, setOrgs] = useState<any[]>([]);
  const [reportText, setReportText] = useState("");
  const [category, setCategory] = useState("phishing");
  const [orgName, setOrgName] = useState("");
  const [digest, setDigest] = useState("instant");
  const [newPassword, setNewPassword] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [connecting, setConnecting] = useState("");
  const [loading, setLoading] = useState(true);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [filter, setFilter] = useState("all");
  const [botPrefs, setBotPrefs] = useState({ enabled: true, commandOnly: true, privateReplies: true, groupQuiet: true, threatAlerts: true, linkScanning: true, mediaScanning: false, welcomeMessage: false, prefix: ".", replyMode: "commands", language: "auto" });
  const [botSaved, setBotSaved] = useState(false);
  const [postDraft, setPostDraft] = useState("");
  const [postChannel, setPostChannel] = useState("instagram");
  const [socialView, setSocialView] = useState("all");

  const titles: Record<Tab, string> = { overview: "Overview", connections: "Connected accounts", social: "Social media management", bot: "Bot settings", activity: "Security activity", reports: "Private reports", business: "Business workspace", settings: "Account settings" };
  const initials = useMemo(() => email ? email.slice(0, 1).toUpperCase() : "F", [email]);

  async function load(accessToken: string) {
    const headers = { Authorization: "Bearer " + accessToken };
    const results = await Promise.allSettled([
      fetch("/api/reports", { headers }), fetch("/api/history", { headers }),
      fetch("/api/organizations", { headers }), fetch("/api/alerts", { headers }),
      fetch("/api/social/connections", { headers })
    ]);
    const read = async (item: PromiseSettledResult<Response>) => {
      if (item.status !== "fulfilled") return null;
      try { return { response: item.value, data: await item.value.json() }; } catch { return null; }
    };
    const [r,s,o,a,c] = await Promise.all(results.map(read));
    if (r?.response.ok) setReports(r.data.reports || []);
    if (s?.response.ok) setScans(s.data.scans || []);
    if (o?.response.ok) setOrgs(o.data.organizations || []);
    if (a?.response.ok) setDigest(a.data.preferences?.digest || "instant");
    if (c?.response.ok) setConnections(c.data.connections || []);
    else if (c?.response.status === 503) setNotice(c.data.error || "Connected-account storage needs setup.");
  }

  useEffect(() => {
    try { const saved = localStorage.getItem("fraudguard-bot-preferences"); if (saved) setBotPrefs(current => ({ ...current, ...JSON.parse(saved) })); const draft = localStorage.getItem("fraudguard-social-draft"); if (draft) { const parsed = JSON.parse(draft); setPostDraft(parsed.content || ""); setPostChannel(parsed.channel || "instagram"); } } catch { /* use safe defaults */ }
  }, []);

  useEffect(() => {
    let alive = true;
    if (!auth) { setLoading(false); setNotice("Supabase authentication is not configured. Add the public Supabase URL and publishable key in Vercel."); return; }
    auth.auth.getSession().then(async ({ data }) => {
      if (!alive) return;
      if (!data.session) { window.location.replace("/auth"); return; }
      setToken(data.session.access_token);
      setEmail(data.session.user.email || "");
      await load(data.session.access_token);
      if (alive) setLoading(false);
    }).catch(() => { if (alive) { setLoading(false); window.location.replace("/auth"); } });
    const { data: listener } = auth.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT" || !session) window.location.replace("/auth");
      else { setToken(session.access_token); setEmail(session.user.email || ""); }
    });
    const params = new URLSearchParams(window.location.search);
    if (params.get("social_connected") || params.get("social_error")) {
      setTab("connections");
      setNotice(params.get("social_error") ? "Connection was not completed: " + params.get("social_error") : "Authorization returned. Refreshing your connected accounts.");
      window.history.replaceState({}, "", window.location.pathname);
    }
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, []);

  async function refresh() { if (!token) return; setBusy(true); try { await load(token); setNotice("Your account information has been refreshed."); } finally { setBusy(false); } }
  async function connect(provider: "meta" | "google") {
    setConnecting(provider); setNotice("");
    try {
      const response = await fetch("/api/social/connect", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + token }, body: JSON.stringify({ provider }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not start secure authorization.");
      if (!data.authorization_url) throw new Error("The provider did not return an authorization URL.");
      window.location.assign(data.authorization_url);
    } catch (e) { setNotice(e instanceof Error ? e.message : "Connection could not start."); setConnecting(""); }
  }
  async function disconnect(id: string) {
    if (!window.confirm("Disconnect this account and delete its stored FraudGuard authorization tokens?")) return;
    setBusy(true);
    try {
      const response = await fetch("/api/social/connections", { method: "DELETE", headers: { "Content-Type": "application/json", Authorization: "Bearer " + token }, body: JSON.stringify({ id }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not disconnect account.");
      setConnections(items => items.filter(item => item.id !== id));
      setNotice("Account disconnected. Also revoke FraudGuard from the platform's connected-app settings to fully remove access.");
    } catch (e) { setNotice(e instanceof Error ? e.message : "Could not disconnect account."); }
    finally { setBusy(false); }
  }
  async function signOut() { if (auth) await auth.auth.signOut(); window.location.replace("/auth"); }
  async function submitReport(e: FormEvent) {
    e.preventDefault(); setBusy(true); setNotice("");
    try {
      const response = await fetch("/api/reports", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + token }, body: JSON.stringify({ category, channel: "other", description: reportText }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error || "Report submission failed.");
      setReportText(""); await load(token); setNotice("Your private report has been submitted for review.");
    } catch (e) { setNotice(e instanceof Error ? e.message : "Report submission failed."); }
    finally { setBusy(false); }
  }
  async function createOrg(e: FormEvent) {
    e.preventDefault(); setBusy(true); setNotice("");
    try {
      const response = await fetch("/api/organizations", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + token }, body: JSON.stringify({ name: orgName }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error || "Workspace creation failed.");
      setOrgName(""); await load(token); setNotice("Business workspace created.");
    } catch (e) { setNotice(e instanceof Error ? e.message : "Workspace creation failed."); }
    finally { setBusy(false); }
  }
  async function savePassword(e: FormEvent) {
    e.preventDefault(); if (!auth || newPassword.length < 8) { setNotice("Choose a password with at least 8 characters."); return; }
    setBusy(true);
    try { const { error } = await auth.auth.updateUser({ password: newPassword }); if (error) throw error; setNewPassword(""); setNotice("Your password has been updated."); }
    catch (e) { setNotice(e instanceof Error ? e.message : "Password could not be updated."); }
    finally { setBusy(false); }
  }
  function saveBotPreferences(e: FormEvent) {
    e.preventDefault();
    try { localStorage.setItem("fraudguard-bot-preferences", JSON.stringify(botPrefs)); setBotSaved(true); setNotice("Bot preferences saved on this device. Connect the bot control API to apply them to live conversations."); window.setTimeout(() => setBotSaved(false), 2500); }
    catch { setNotice("Could not save preferences in this browser."); }
  }

  async function saveAlerts(e: FormEvent) {
    e.preventDefault(); setBusy(true);
    try {
      const response = await fetch("/api/alerts", { method: "PUT", headers: { "Content-Type": "application/json", Authorization: "Bearer " + token }, body: JSON.stringify({ email_alerts: true, high_risk_only: true, digest }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error || "Could not save preferences.");
      setNotice("Alert preferences saved. Delivery still requires an email notification provider.");
    } catch (e) { setNotice(e instanceof Error ? e.message : "Could not save preferences."); }
    finally { setBusy(false); }
  }

  if (loading) return <main className="fg-dashboard-loading"><div className="fg-loading-mark"><ShieldCheck size={30}/></div><b>SECURING YOUR WORKSPACE</b><span>Loading your private account data…</span><i/></main>;
  if (!token) return <main className="fg-dashboard-loading"><div className="fg-loading-mark"><ShieldCheck size={30}/></div><b>ACCOUNT CONFIGURATION REQUIRED</b><span>{notice || "Sign in to continue."}</span><a href="/auth">Open secure sign in <ArrowUpRight size={14}/></a></main>;

  const nav: { id: Tab; label: string; icon: any }[] = [
    { id: "overview", label: "Overview", icon: Activity }, { id: "connections", label: "Connect accounts", icon: Link2 },
    { id: "social", label: "Social management", icon: ChartNoAxesCombined }, { id: "bot", label: "Bot settings", icon: Bot },
    { id: "activity", label: "Security activity", icon: History }, { id: "reports", label: "Private reports", icon: FileText },
    { id: "business", label: "Business space", icon: Building2 }, { id: "settings", label: "Account settings", icon: Settings }
  ];
  const connectedCount = connections.length;
  const activePlatforms = platforms.filter(p => p.status === "ready");
  const visiblePlatforms = platforms.filter(p => filter === "all" || (filter === "ready" ? p.status === "ready" : p.status === "setup"));
  const recentScans = scans.slice(0, 5);

  return <main className="fg-dashboard">
    {mobileMenu && <button className="fg-mobile-scrim" onClick={() => setMobileMenu(false)} aria-label="Close navigation"/>}
    <aside className={"fg-sidebar " + (mobileMenu ? "open" : "")}>
      <a className="fg-brand" href="/portal"><span><ShieldCheck size={22}/></span><b>FRAUD<span>GUARD</span></b><small>PERSONAL SECURITY OS</small></a>
      <div className="fg-workspace-chip"><Fingerprint size={17}/><div><b>Personal workspace</b><small>Private account</small></div><span className="fg-online-dot"/></div>
      <div className="fg-nav-label">WORKSPACE</div>
      <nav>{nav.map(item => { const Icon = item.icon; return <button key={item.id} className={tab === item.id ? "active" : ""} onClick={() => { setTab(item.id); setMobileMenu(false); }}><Icon size={17}/>{item.label}{item.id === "connections" && <em>{connectedCount}</em>}</button>; })}</nav>
      <div className="fg-sidebar-bottom"><div className="fg-help-card"><CircleHelp size={17}/><b>Stay one step ahead</b><p>Never share passwords, PINs, OTPs or recovery codes with anyone.</p></div><button className="fg-user-card" onClick={() => setTab("settings")}><span>{initials}</span><div><b>{email.split("@")[0]}</b><small>Manage your account</small></div><Settings size={15}/></button></div>
    </aside>
    <section className="fg-main">
      <header className="fg-topbar"><button className="fg-menu-button" onClick={() => setMobileMenu(true)} aria-label="Open navigation"><Menu size={20}/></button><div className="fg-crumb">WORKSPACE <ChevronRight size={13}/><b>{titles[tab]}</b></div><div className="fg-top-actions"><span className="fg-secure-indicator"><i/> PRIVATE SESSION</span><button className="fg-icon-button" onClick={refresh} aria-label="Refresh account data" disabled={busy}><RefreshCw size={16}/></button><button className="fg-avatar" onClick={() => setTab("settings")}>{initials}</button></div></header>
      <div className="fg-content">
        <div className="fg-welcome"><div><div className="fg-eyebrow"><span/> YOUR PRIVATE SECURITY WORKSPACE</div><h1>{tab === "overview" ? "Good to see you." : titles[tab] + "."}</h1><p>{tab === "overview" ? "Your accounts, security activity and protection settings — all in one place." : "Manage your FraudGuard workspace and account preferences."}</p></div><button className="fg-refresh-button" onClick={refresh} disabled={busy}><RefreshCw size={14}/> Refresh</button></div>
        {notice && <div className="fg-notice" role="status"><Shield size={16}/><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Dismiss"><X size={15}/></button></div>}

        {tab === "overview" && <>
          <section className="fg-hero"><div className="fg-hero-copy"><span className="fg-hero-tag"><Sparkles size={13}/> FRAUDGUARD COMMAND CENTRE</span><h2>Your digital life.<br/><em>Under your control.</em></h2><p>Connect eligible accounts, review your security history and keep your account settings in one private workspace.</p><button onClick={() => setTab("connections")}>Manage connected accounts <ArrowRight size={15}/></button><small><LockKeyhole size={12}/> Official authorization only · Revoke access anytime</small></div><div className="fg-hero-graphic"><div className="fg-orbit fg-orbit-a"/><div className="fg-orbit fg-orbit-b"/><div className="fg-shield"><ShieldCheck size={68}/></div><span className="fg-float fg-float-a"><Link2 size={14}/> ACCOUNT LINKS</span><span className="fg-float fg-float-b"><Activity size={14}/> SECURITY DATA</span></div></section>
          <div className="fg-stats"><article><span><Link2 size={17}/></span><small>CONNECTED ACCOUNTS</small><b>{connectedCount}</b><em>{connectedCount ? "Authorized accounts" : "Connect your first account"}</em></article><article><span><History size={17}/></span><small>SCAN HISTORY</small><b>{scans.length}</b><em>Saved scan summaries</em></article><article><span><FileText size={17}/></span><small>PRIVATE REPORTS</small><b>{reports.length}</b><em>Reports in your workspace</em></article><article><span><Building2 size={17}/></span><small>BUSINESS SPACES</small><b>{orgs.length}</b><em>Organisations you manage</em></article></div>

          <section className="fg-map-panel">
            <div className="fg-panel-head"><div><h3><Globe2 size={16}/> Global threat landscape</h3><p>Illustrative network map — not live device tracking or verified incident locations.</p></div><span className="fg-map-live"><i/> MAP VIEW</span></div>
            <div className="fg-world-map">
              <svg viewBox="0 0 900 340" role="img" aria-label="Stylized world map with illustrative security signal routes">
                <defs><pattern id="fg-map-grid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke="#d8bb4a" strokeOpacity=".09"/></pattern><radialGradient id="fg-map-glow"><stop stopColor="#f7d85a" stopOpacity=".22"/><stop offset="1" stopColor="#f7d85a" stopOpacity="0"/></radialGradient></defs>
                <rect width="900" height="340" fill="url(#fg-map-grid)"/>
                <g fill="#c6ad4d" fillOpacity=".17" stroke="#d9bd59" strokeOpacity=".36" strokeWidth="1.2">
                  <path d="m75 83 24-28 49-12 35 13 14 26-15 17-7 28-24 12-17 37-26-4-13-29-24-15-9-26Z"/>
                  <path d="m197 187 29 10 18 31-9 35-17 32-16-15-9-38-13-27Z"/>
                  <path d="m365 78 28-19 41 5 22 18-6 20-31 4-16 18-29-10-23-17Z"/>
                  <path d="m408 126 39-12 43 20 15 38-13 49-29 49-28-14-11-42-23-27-11-37Z"/>
                  <path d="m463 71 54-24 80 4 40 24 54 1 41 29-11 25-48 4-30 26-42-10-28 15-35-20-37 9-30-29-33-4-19-24Z"/>
                  <path d="m657 197 40-14 48 12 26 30-18 34-42 5-33-21-28-17Z"/>
                  <path d="m774 265 17-7 20 9-6 17-22 3Z"/>
                </g>
                <g fill="none" stroke="#f4d65c" strokeOpacity=".58" strokeWidth="1.5" strokeDasharray="5 6"><path d="M160 125Q340 5 475 142T735 128"/><path d="M160 125Q210 240 430 180T690 222"/><path d="M475 142Q540 255 690 222"/><path d="M475 142Q580 75 735 128"/></g>
                <g><circle cx="160" cy="125" r="30" fill="url(#fg-map-glow)"/><circle cx="160" cy="125" r="5" fill="#ffe36c"/><circle cx="475" cy="142" r="30" fill="url(#fg-map-glow)"/><circle cx="475" cy="142" r="5" fill="#ffe36c"/><circle cx="690" cy="222" r="30" fill="url(#fg-map-glow)"/><circle cx="690" cy="222" r="5" fill="#ffe36c"/><circle cx="735" cy="128" r="4" fill="#ffe36c"/></g>
                <g fill="#e7d58d" fontSize="10" fontFamily="sans-serif"><text x="125" y="105">AMERICAS</text><text x="430" y="117">EUROPE / AFRICA</text><text x="680" y="198">ASIA PACIFIC</text></g>
              </svg>
              <div className="fg-map-legend"><span><i/> Signal route</span><span><i/> Illustrative node</span><b>MAP DATA: DECORATIVE</b></div>
            </div>
          </section>
          <div className="fg-section-title"><div><h2>Account control centre</h2><p>Jump directly to the tools you need.</p></div><span>PERSONAL WORKSPACE</span></div>
          <div className="fg-action-grid"><button onClick={() => setTab("connections")}><span><Link2 size={20}/></span><b>Connect social accounts</b><small>Authorize and manage eligible platforms</small><ArrowUpRight size={16}/></button><button onClick={() => setTab("activity")}><span><Activity size={20}/></span><b>Review security activity</b><small>See saved scans and account history</small><ArrowUpRight size={16}/></button><button onClick={() => setTab("reports")}><span><FileText size={20}/></span><b>Manage private reports</b><small>Submit and review incidents</small><ArrowUpRight size={16}/></button><button onClick={() => setTab("settings")}><span><Settings size={20}/></span><b>Account preferences</b><small>Update password and alerts</small><ArrowUpRight size={16}/></button></div>
          <div className="fg-lower-grid"><section className="fg-panel"><div className="fg-panel-head"><div><h3>Connected identities</h3><p>Accounts authorized by you</p></div><button onClick={() => setTab("connections")}>Manage all <ArrowUpRight size={13}/></button></div>{connections.slice(0,3).length ? connections.slice(0,3).map(c=><div className="fg-mini-row" key={c.id}><span className="fg-mini-icon"><Globe2 size={16}/></span><div><b>{c.account_name}</b><small>{c.provider.toUpperCase()} · Connected {new Date(c.connected_at).toLocaleDateString()}</small></div><i>CONNECTED</i></div>) : <div className="fg-empty-inline"><Link2 size={19}/><b>No accounts connected yet</b><small>Connect an eligible social account to get started.</small><button onClick={() => setTab("connections")}>Connect an account <ArrowRight size={13}/></button></div>}</section><section className="fg-panel"><div className="fg-panel-head"><div><h3>Recent activity</h3><p>Latest saved scan summaries</p></div><button onClick={() => setTab("activity")}>View history <ArrowUpRight size={13}/></button></div>{recentScans.length ? recentScans.slice(0,3).map(s=><div className="fg-mini-row" key={s.id}><span className="fg-mini-icon warning"><Shield size={16}/></span><div><b>{s.scan_type} scan · {s.score}/100</b><small>{new Date(s.created_at).toLocaleString()}</small></div><i className="fg-risk">{s.risk_level}</i></div>) : <div className="fg-empty-inline"><Clock3 size={19}/><b>No saved activity</b><small>Completed scans will appear here when history is stored.</small></div>}</section></div>
          <div className="fg-disclaimer"><AlertTriangle size={15}/><p><b>Transparency matters.</b> A connected social account does not automatically grant access to private messages. FraudGuard only receives data explicitly approved by each platform. Continuous inbox monitoring and automatic threat alerts are not active unless the relevant integrations are configured.</p></div>
        </>}

        {tab === "connections" && <>
          <section className="fg-connect-hero"><div><span className="fg-hero-tag"><LockKeyhole size={13}/> OFFICIAL PLATFORM AUTHORIZATION</span><h2>One secure place<br/>for your <em>social accounts.</em></h2><p>Connect accounts through each platform's official sign-in. FraudGuard never asks you to enter your social-media password.</p><div className="fg-benefits"><span><Check size={13}/> You approve access</span><span><Check size={13}/> Permission-limited</span><span><Check size={13}/> Disconnect anytime</span></div></div><div className="fg-connect-art"><div><ShieldCheck size={57}/></div><span>YOUR ACCOUNTS · YOUR CONTROL</span></div></section>
          <div className="fg-section-title"><div><h2>Your connected accounts</h2><p>{connectedCount} authorized account{connectedCount === 1 ? "" : "s"} linked to this profile.</p></div><span>{connectedCount} CONNECTED</span></div>
          <div className="fg-connected-list">{connections.length ? connections.map(c=><article key={c.id}><span className="fg-connected-icon"><Globe2 size={19}/></span><div><b>{c.account_name}</b><small>{c.provider.toUpperCase()} · Added {new Date(c.connected_at).toLocaleDateString()} · {c.scopes?.length || 0} approved permissions</small></div><i><span/> ACTIVE</i><button onClick={() => disconnect(c.id)} disabled={busy}><Trash2 size={14}/> Disconnect</button></article>) : <div className="fg-empty-inline"><Link2 size={23}/><b>Your connected account list is empty</b><small>Choose an eligible platform below to start a secure authorization flow.</small></div>}</div>
          <div className="fg-section-title"><div><h2>Available platforms</h2><p>Connect now or review the requirements for other channels.</p></div><span>8 INTEGRATIONS</span></div>
          <div className="fg-filter">{[{id:"all",label:"All platforms"},{id:"ready",label:"Connect now"},{id:"setup",label:"Setup required"}].map(f=><button key={f.id} className={filter===f.id?"selected":""} onClick={()=>setFilter(f.id)}>{f.label}</button>)}</div>
          <div className="fg-platform-grid">{visiblePlatforms.map(p=>{const Icon=p.icon;return <article key={p.name}><div className="fg-platform-top"><span className={"fg-platform-icon "+p.name.toLowerCase().split(" ")[0]}><Icon size={22}/></span><i className={p.status==="ready"?"ready":"pending"}>{p.status==="ready"?"OAUTH AVAILABLE":"SETUP REQUIRED"}</i></div><h3>{p.name}</h3><p>{p.detail}</p>{p.status==="ready"?<button onClick={()=>connect(p.provider as "meta"|"google")} disabled={!!connecting}>{connecting===p.provider?"Opening secure sign-in…":"Connect "+p.name}<ArrowUpRight size={14}/></button>:<button className="disabled" disabled><LockKeyhole size={13}/> {p.name==="WhatsApp Business"||p.name==="Telegram"?"Channel configuration required":"Developer approval required"}</button>}</article>})}</div>
          <div className="fg-disclaimer"><ShieldCheck size={16}/><p>Disconnecting here deletes FraudGuard's stored token record. For full revocation, also remove FraudGuard from the platform's connected-app or business settings. API permissions vary by provider.</p></div>
        </>}


        {tab === "social" && <>
          <section className="fg-social-hero">
            <div><span className="fg-hero-tag"><ChartNoAxesCombined size={14}/> SOCIAL COMMAND CENTRE</span><h2>Manage your social<br/><em>presence in one place.</em></h2><p>See connected identities, prepare content and jump to account controls. Publishing, inbox sync and analytics only activate when each platform grants the required API permissions.</p><div className="fg-social-hero-actions"><button onClick={() => setTab("connections")}>Connect another account <ArrowRight size={14}/></button><button className="ghost" onClick={() => setSocialView("connected")}>View connected only</button></div></div>
            <div className="fg-social-orbit"><div className="fg-social-orbit-ring"/><span><Instagram size={28}/></span><i className="node node-a"/><i className="node node-b"/><i className="node node-c"/></div>
          </section>
          <div className="fg-stats fg-social-stats"><article><span><Link2 size={17}/></span><small>LINKED PROFILES</small><b>{connectedCount}</b><em>Officially authorized</em></article><article><span><CalendarDays size={17}/></span><small>CONTENT DRAFTS</small><b>{postDraft.trim() ? "1" : "0"}</b><em>Drafts in this session</em></article><article><span><MessageSquare size={17}/></span><small>INBOX CHANNELS</small><b>—</b><em>Requires messaging API</em></article><article><span><ChartNoAxesCombined size={17}/></span><small>LIVE ANALYTICS</small><b>—</b><em>Provider insights not loaded</em></article></div>
          <div className="fg-section-title"><div><h2>Your social accounts</h2><p>Manage authorized profiles and their access.</p></div><span>{connectedCount} LINKED</span></div>
          <div className="fg-connected-list">{connections.length ? connections.map(c=><article key={c.id}><span className="fg-connected-icon"><Globe2 size={19}/></span><div><b>{c.account_name}</b><small>{c.provider.toUpperCase()} · {c.scopes?.length || 0} approved permissions</small></div><i><span/> ACTIVE</i><button onClick={() => disconnect(c.id)} disabled={busy}><Trash2 size={14}/> Disconnect</button></article>) : <div className="fg-empty-inline"><Link2 size={22}/><b>No social accounts linked yet</b><small>Connect Facebook, Instagram or YouTube to start managing approved account data.</small><button onClick={() => setTab("connections")}>Connect accounts <ArrowRight size={13}/></button></div>}</div>
          <div className="fg-two-col fg-social-tools">
            <section className="fg-panel"><div className="fg-panel-head"><div><h3><CalendarDays size={16}/> Content planner</h3><p>Prepare a draft before publishing.</p></div><span className="fg-local-tag">DRAFT ONLY</span></div><form className="fg-form" onSubmit={e=>{e.preventDefault();try{localStorage.setItem("fraudguard-social-draft",JSON.stringify({content:postDraft,channel:postChannel,updatedAt:new Date().toISOString()}));setNotice("Content draft saved on this device. Publishing is not enabled until a platform publishing permission is configured.");}catch{setNotice("Could not save this draft in your browser.");}}}><label>DESTINATION</label><select value={postChannel} onChange={e=>setPostChannel(e.target.value)}><option value="instagram">Instagram</option><option value="facebook">Facebook Page</option><option value="youtube">YouTube</option></select><label>POST CONTENT</label><textarea rows={4} maxLength={2000} value={postDraft} onChange={e=>setPostDraft(e.target.value)} placeholder="Write a caption or content brief…"/><button disabled={!postDraft.trim()}>Save content draft <Check size={14}/></button></form></section>
            <section className="fg-panel"><div className="fg-panel-head"><div><h3><MessageSquare size={16}/> Inbox & engagement</h3><p>Connection readiness at a glance.</p></div><span className="fg-local-tag">API STATUS</span></div><div className="fg-inbox-readiness"><span><MessageCircle size={18}/></span><div><b>Private inbox sync</b><small>Not enabled — requires approved messaging permissions and webhook setup.</small></div><i>NOT CONNECTED</i></div><div className="fg-inbox-readiness"><span><Bell size={18}/></span><div><b>Comment and mention alerts</b><small>Available only where the platform API grants these events.</small></div><i>PERMISSION BASED</i></div><button className="fg-wide-secondary" onClick={()=>setTab("connections")}>Review platform integrations <ArrowRight size={14}/></button></section>
          </div>
        </>}

        {tab === "bot" && <>
          <section className="fg-bot-hero"><div><span className="fg-hero-tag"><Bot size={14}/> FRAUDGUARD AUTOMATION</span><h2>Your assistant.<br/><em>Your rules.</em></h2><p>Configure how the FraudGuard bot should behave in private chats and groups. These preferences are saved in this browser until the live bot control API is connected.</p></div><div className="fg-bot-status"><span><Radio size={22}/></span><b>CONTROL PANEL</b><small>LOCAL PREFERENCES</small><i>NOT SYNCED TO BOT</i></div></section>
          <div className="fg-bot-layout">
            <form className="fg-panel fg-bot-settings" onSubmit={saveBotPreferences}>
              <div className="fg-panel-head"><div><h3><SlidersHorizontal size={16}/> Message behaviour</h3><p>Choose when the assistant should respond.</p></div><span className="fg-local-tag">PREFERENCES</span></div>
              {[
                {key:"enabled",label:"Enable bot assistant",desc:"Master switch for the preferred bot behaviour."},
                {key:"commandOnly",label:"Respond only to commands",desc:"Ignore ordinary messages unless a command is used."},
                {key:"privateReplies",label:"Private replies by default",desc:"Keep security guidance in the user's private chat."},
                {key:"groupQuiet",label:"Stay quiet in group chats",desc:"Do not send unsolicited messages to groups."},
                {key:"threatAlerts",label:"Show suspicious-link warnings",desc:"Flag risky links when supported scanning is active."},
                {key:"linkScanning",label:"Enable link scanning",desc:"Allow URL checks when the connected service supports them."},
                {key:"mediaScanning",label:"Allow image and media analysis",desc:"Analyse media deliberately submitted by the user."},
                {key:"welcomeMessage",label:"Send a welcome message",desc:"Greet a user when they first open the bot."}
              ].map(setting=><label className="fg-toggle-row" key={setting.key}><span><b>{setting.label}</b><small>{setting.desc}</small></span><input type="checkbox" checked={!!(botPrefs as any)[setting.key]} onChange={e=>setBotPrefs(p=>({...p,[setting.key]:e.target.checked}))}/><i/></label>)}
              <div className="fg-bot-fields"><label>COMMAND PREFIX<input value={botPrefs.prefix} maxLength={3} onChange={e=>setBotPrefs(p=>({...p,prefix:e.target.value}))}/></label><label>REPLY MODE<select value={botPrefs.replyMode} onChange={e=>setBotPrefs(p=>({...p,replyMode:e.target.value}))}><option value="commands">Commands only</option><option value="private">Private chat assistant</option><option value="mentions">Commands and mentions</option></select></label><label>LANGUAGE<select value={botPrefs.language} onChange={e=>setBotPrefs(p=>({...p,language:e.target.value}))}><option value="auto">Auto detect</option><option value="en">English</option><option value="ha">Hausa</option><option value="yo">Yoruba</option><option value="ig">Igbo</option><option value="pidgin">Nigerian Pidgin</option></select></label></div>
              <button className="fg-save-bot" type="submit"><Check size={15}/>{botSaved?"Saved on this device":"Save bot preferences"}</button>
            </form>
            <div className="fg-bot-side">
              <section className="fg-panel"><div className="fg-panel-head"><div><h3><Workflow size={16}/> Command centre</h3><p>Suggested command references.</p></div></div>{[{cmd:".help",desc:"Show available commands"},{cmd:".scan",desc:"Analyse a suspicious message or URL"},{cmd:".report",desc:"Prepare a private incident report"},{cmd:".settings",desc:"Show bot configuration"},{cmd:".status",desc:"Check integration health"}].map(c=><div className="fg-command-row" key={c.cmd}><code>{c.cmd}</code><span>{c.desc}</span><i>REFERENCE</i></div>)}</section>
              <section className="fg-panel"><div className="fg-panel-head"><div><h3><ShieldCheck size={16}/> Safety controls</h3><p>Recommended default protections.</p></div></div><div className="fg-safety-list"><span><Check size={13}/> Never request OTPs or passwords</span><span><Check size={13}/> No unsolicited group messages</span><span><Check size={13}/> Confirm before destructive actions</span><span><Check size={13}/> Keep private chats private</span></div><p className="fg-bot-api-note">These are dashboard preferences and command references, not a live connection to your separate WhatsApp bot. A bot API endpoint is required to synchronize and enforce them.</p></section>
            </div>
          </div>
        </>}
        {tab === "activity" && <><div className="fg-section-title"><div><h2>Security activity</h2><p>Your saved scan summaries and workspace events.</p></div><span>{scans.length} SAVED SCANS</span></div><section className="fg-panel">{recentScans.length ? scans.map(s=><div className="fg-history-row" key={s.id}><span className="fg-mini-icon warning"><Shield size={17}/></span><div><b>{s.scan_type} scan</b><small>{new Date(s.created_at).toLocaleString()}</small></div><strong>{s.score}/100</strong><i>{s.risk_level} risk</i></div>) : <div className="fg-empty-inline"><History size={22}/><b>No saved scans yet</b><small>When scan history is available, your saved summaries will appear here.</small></div>}</section><div className="fg-disclaimer"><AlertTriangle size={15}/><p>Only saved scan summaries are shown. Raw pasted message content is not stored in this history.</p></div></>}

        {tab === "reports" && <><div className="fg-section-title"><div><h2>Private incident reports</h2><p>Submit suspicious activity and review reports tied to your account.</p></div><span>{reports.length} REPORTS</span></div><div className="fg-two-col"><section className="fg-panel"><h3>Submit a private report</h3><p>Do not include passwords, PINs or one-time codes.</p><form className="fg-form" onSubmit={submitReport}><label>Report category</label><select value={category} onChange={e=>setCategory(e.target.value)}><option value="phishing">Phishing</option><option value="impersonation">Impersonation</option><option value="investment">Investment scam</option><option value="payment">Payment / fake transfer</option><option value="romance">Romance scam</option><option value="job">Job scam</option><option value="other">Other</option></select><label>What happened?</label><textarea required minLength={12} maxLength={8000} rows={5} value={reportText} onChange={e=>setReportText(e.target.value)} placeholder="Describe the suspicious activity…"/><button disabled={busy}>Submit private report <ArrowUpRight size={14}/></button></form></section><section className="fg-panel"><h3>Your submitted reports</h3>{reports.length?reports.map(r=><div className="fg-report-row" key={r.id}><b>{r.category}</b><i>{String(r.status).replaceAll("_"," ")}</i><small>{new Date(r.created_at).toLocaleString()}</small><p>{r.description}</p></div>):<div className="fg-empty-inline"><FileText size={20}/><b>No reports submitted</b><small>Your private reports will be listed here.</small></div>}</section></div></>}

        {tab === "business" && <><div className="fg-section-title"><div><h2>Business workspace</h2><p>Create a separate space for your organisation.</p></div><span>{orgs.length} WORKSPACES</span></div><div className="fg-two-col"><section className="fg-panel"><h3>Create an organisation</h3><p>Set up a workspace for business security administration.</p><form className="fg-form" onSubmit={createOrg}><label>Business or organisation name</label><input required minLength={2} maxLength={120} value={orgName} onChange={e=>setOrgName(e.target.value)} placeholder="Your company name"/><button disabled={busy}>Create workspace <ArrowUpRight size={14}/></button></form></section><section className="fg-panel"><h3>Your organisations</h3>{orgs.length?orgs.map(o=><div className="fg-report-row" key={o.id}><b>{o.name}</b><i>{o.role}</i></div>):<div className="fg-empty-inline"><Building2 size={20}/><b>No business spaces yet</b><small>Create one to get started.</small></div>}</section></div></>}

        {tab === "settings" && <><div className="fg-settings-grid"><section className="fg-panel fg-profile-panel"><div className="fg-profile-avatar">{initials}</div><div><span className="fg-hero-tag">ACCOUNT IDENTITY</span><h2>{email.split("@")[0]}</h2><p>{email}</p><small><ShieldCheck size={13}/> Signed-in account · Private session</small></div></section><section className="fg-panel"><div className="fg-panel-head"><div><h3><LockKeyhole size={16}/> Change password</h3><p>Choose a strong password you do not reuse elsewhere.</p></div></div><form className="fg-form" onSubmit={savePassword}><label>New password</label><input type="password" minLength={8} required value={newPassword} onChange={e=>setNewPassword(e.target.value)} placeholder="At least 8 characters"/><button disabled={busy}>Update password <ArrowUpRight size={14}/></button></form></section><section className="fg-panel"><div className="fg-panel-head"><div><h3><Bell size={16}/> Alert preferences</h3><p>Choose the summary frequency saved to your account.</p></div></div><form className="fg-form" onSubmit={saveAlerts}><label>Digest frequency</label><select value={digest} onChange={e=>setDigest(e.target.value)}><option value="instant">Instant</option><option value="daily">Daily summary</option><option value="weekly">Weekly summary</option><option value="off">Off</option></select><button disabled={busy}>Save preferences <ArrowUpRight size={14}/></button></form><small className="fg-muted-note">Email and push delivery require a notification provider and are not active yet.</small></section><section className="fg-panel fg-danger-panel"><div><h3><LogOut size={16}/> Sign out of FraudGuard</h3><p>End this session on the current device.</p></div><button onClick={signOut}><LogOut size={15}/> Sign out</button></section></div><div className="fg-disclaimer"><LockKeyhole size={15}/><p>Your password is managed by Supabase Authentication. FraudGuard does not store your plain-text password. To revoke social access, use Connected accounts and the platform's own connected-app settings.</p></div></>}
        <footer className="fg-footer"><span>© 2026 FraudGuard Security</span><span><ShieldCheck size={13}/> PRIVATE BY DESIGN</span><a href="https://supabase.com/docs/guides/auth" target="_blank" rel="noreferrer">Authentication help <ArrowUpRight size={12}/></a></footer>
      </div>
    </section>
  </main>;
}
