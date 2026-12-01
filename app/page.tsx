"use client";

import { useMemo, useState } from "react";
import {
  Activity, ArrowRight, BadgeCheck, Bell, BookOpen, Check, ChevronRight,
  CircleHelp, Clock3, ExternalLink, FileSearch, Globe2, History, Home,
  Link2, LockKeyhole, Menu, MessageSquareText, Phone, ScanLine, Search,
  Shield, ShieldAlert, ShieldCheck, Sparkles, Upload, Users, X, Zap
} from "lucide-react";

type ScanType = "message" | "link" | "investment";
type Signal = { title: string; detail: string; severity: "high" | "medium" | "low" };
type ScanResult = {
  score: number;
  level: "low" | "medium" | "high";
  verdict: string;
  summary: string;
  signals: Signal[];
  recommendations: string[];
  checkedAt: string;
};

const nav = [
  { id: "overview", label: "Overview", icon: Home },
  { id: "checker", label: "Scam checker", icon: ScanLine },
  { id: "library", label: "Scam library", icon: BookOpen },
  { id: "reports", label: "Community reports", icon: Users },
];

const guides = [
  { tag: "BANKING", title: "Fake bank alerts & payment screenshots", body: "Confirm every credit inside your bank app. SMS alerts and edited transfer receipts are not proof of payment.", color: "cyan" },
  { tag: "ACCOUNT SAFETY", title: "OTP, PIN and account takeover tricks", body: "Never share a one-time code, PIN or password—even with someone claiming to be bank support.", color: "violet" },
  { tag: "JOBS", title: "Job offers that ask you to pay first", body: "Be careful with registration, training, interview or activation fees. Verify employers through independently found channels.", color: "amber" },
  { tag: "INVESTMENT", title: "Guaranteed returns and Ponzi schemes", body: "Promises of fixed, unusually high returns and rewards for recruiting friends deserve serious scrutiny.", color: "red" },
];

function Brand() {
  return <div className="ss-brand"><span className="ss-brand-mark"><ShieldCheck size={22}/></span><span>scam<span className="ss-brand-accent">shield</span><small>AFRICA'S DIGITAL SAFETY LAYER</small></span></div>;
}

export default function HomePage() {
  const [active, setActive] = useState("overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scanType, setScanType] = useState<ScanType>("message");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<ScanResult | null>(null);
  const [history, setHistory] = useState<ScanResult[]>([]);
  const [notice, setNotice] = useState("");

  const riskLabel = useMemo(() => result?.level === "high" ? "High risk" : result?.level === "medium" ? "Needs caution" : "Lower risk detected", [result]);

  async function runScan() {
    if (content.trim().length < 5) { setError("Add a message, link or phone number to check."); return; }
    setLoading(true); setError(""); setNotice(""); setResult(null);
    try {
      const response = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: content.trim(), type: scanType })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "We couldn't complete this check.");
      setResult(data);
      setHistory(old => [data, ...old].slice(0, 8));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Network error. Please try again.");
    } finally { setLoading(false); }
  }

  function openChecker(type: ScanType = "message") {
    setActive("checker"); setScanType(type); setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="ss-app">
      <aside className={`ss-sidebar ${mobileOpen ? "is-open" : ""}`}>
        <div className="ss-sidebar-top"><Brand/><button className="ss-close-nav" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={19}/></button></div>
        <div className="ss-workspace"><span className="ss-workspace-icon"><Shield size={17}/></span><span><b>Personal protection</b><small>Free workspace</small></span><span className="ss-live-dot"/></div>
        <p className="ss-nav-caption">WORKSPACE</p>
        <nav className="ss-nav">{nav.map(item => { const Icon = item.icon; return <button key={item.id} className={active === item.id ? "active" : ""} onClick={() => {setActive(item.id);setMobileOpen(false);}}><Icon size={18}/>{item.label}{item.id === "checker" && <span className="ss-nav-new">TOOLS</span>}</button>; })}</nav>
        <p className="ss-nav-caption ss-nav-caption-bottom">YOUR SECURITY</p>
        <button className="ss-nav-link" onClick={() => setActive("history")}><History size={18}/> Scan history</button>
        <button className="ss-nav-link" onClick={() => setActive("settings")}><LockKeyhole size={18}/> Privacy & settings</button>
        <div className="ss-sidebar-spacer"/>
        <div className="ss-side-help"><span className="ss-help-icon"><CircleHelp size={18}/></span><b>Not sure what to do?</b><p>Learn how to spot common scams before they reach you.</p><button onClick={() => setActive("library")}>Explore safety guides <ArrowRight size={14}/></button></div>
        <div className="ss-sidebar-foot"><span className="ss-avatar">G</span><span><b>Guest session</b><small>Your checks stay in this session</small></span><span className="ss-online-dot"/></div>
      </aside>

      <main className="ss-main">
        <header className="ss-topbar">
          <button className="ss-mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu/></button>
          <div className="ss-breadcrumb"><span>ScamShield</span><ChevronRight size={14}/><b>{nav.find(n => n.id === active)?.label || (active === "history" ? "Scan history" : "Privacy & settings")}</b></div>
          <div className="ss-top-actions"><span className="ss-protected"><i/> Protection active</span><button className="ss-top-icon" aria-label="Notifications" onClick={() => setNotice("You’re all caught up. Alerts will appear here when you enable them.")}><Bell size={17}/></button><span className="ss-top-avatar">G</span></div>
        </header>

        <div className="ss-content">
          {active === "overview" && <>
            <div className="ss-welcome"><div><div className="ss-eyebrow"><span/> YOUR DIGITAL SAFETY, IN ONE PLACE</div><h1>Stay one step ahead<br className="ss-desktop-break"/> of <em>the scam.</em></h1><p>Check suspicious messages, links and offers before you click, pay or share.</p></div><div className="ss-welcome-chip"><ShieldCheck size={17}/><span><b>ScamShield</b><small>Built for everyday Africa</small></span></div></div>
            <section className="ss-hero">
              <div className="ss-hero-copy"><div className="ss-hero-kicker"><Sparkles size={14}/> YOUR FIRST LINE OF DEFENCE</div><h2>Something feels off?<br/><span>Check it before you trust it.</span></h2><p>Paste a suspicious WhatsApp message, website link, phone number or investment offer. Get a clear risk assessment and practical next steps.</p><button className="ss-primary" onClick={() => openChecker()}><ScanLine size={17}/> Check something suspicious <ArrowRight size={16}/></button><div className="ss-hero-note"><LockKeyhole size={13}/> Your pasted content is not saved in your account history by default.</div></div>
              <div className="ss-hero-visual" aria-hidden="true"><div className="ss-orbit ss-orbit-one"/><div className="ss-orbit ss-orbit-two"/><div className="ss-shield-core"><ShieldCheck size={76} strokeWidth={1.25}/><span className="ss-core-pulse"/></div><div className="ss-float-card ss-float-a"><span className="ss-float-icon"><Link2 size={15}/></span><span><b>Link inspection</b><small>Look-alike domains</small></span><Check size={15}/></div><div className="ss-float-card ss-float-b"><span className="ss-float-icon violet"><Activity size={15}/></span><span><b>Risk signals</b><small>Pattern detection</small></span><span className="ss-mini-bars"><i/><i/><i/><i/></span></div><i className="ss-spark ss-spark-a"/><i className="ss-spark ss-spark-b"/></div>
            </section>
            <div className="ss-section-head"><div><span className="ss-eyebrow">QUICK CHECKS</span><h2>What do you want to verify?</h2></div><span className="ss-section-muted">Choose a check to get started</span></div>
            <div className="ss-quick-grid">
              <button className="ss-quick-card" onClick={() => openChecker("message")}><span className="ss-quick-icon cyan"><MessageSquareText/></span><b>Message check</b><p>Suspicious SMS, WhatsApp chats and social messages.</p><span className="ss-quick-arrow"><ArrowRight size={16}/></span></button>
              <button className="ss-quick-card" onClick={() => openChecker("link")}><span className="ss-quick-icon violet"><Globe2/></span><b>Website & link check</b><p>Spot suspicious URLs and phishing-style links.</p><span className="ss-quick-arrow"><ArrowRight size={16}/></span></button>
              <button className="ss-quick-card" onClick={() => openChecker("investment")}><span className="ss-quick-icon amber"><Activity/></span><b>Offer & investment check</b><p>Review job offers, giveaways and money-making schemes.</p><span className="ss-quick-arrow"><ArrowRight size={16}/></span></button>
              <button className="ss-quick-card" onClick={() => openChecker("message")}><span className="ss-quick-icon green"><Phone/></span><b>Phone number check</b><p>Review a number and the message or call context around it.</p><span className="ss-quick-arrow"><ArrowRight size={16}/></span></button>
            </div>
            <div className="ss-lower-grid"><section className="ss-panel"><div className="ss-panel-head"><div><span className="ss-eyebrow">LEARN TO SPOT IT</span><h3>Scams to watch out for</h3></div><button onClick={() => setActive("library")}>View all <ArrowRight size={14}/></button></div><div className="ss-guide-list">{guides.slice(0,3).map((g,i)=><button key={g.title} className="ss-guide-row" onClick={() => setActive("library")}><span className={`ss-guide-index ${g.color}`}>0{i+1}</span><span><b>{g.title}</b><small>{g.body}</small></span><ChevronRight size={17}/></button>)}</div></section><section className="ss-panel ss-safety-panel"><span className="ss-safety-icon"><ShieldAlert size={22}/></span><span className="ss-eyebrow">A QUICK REMINDER</span><h3>Pause. Verify. Then act.</h3><p>Never share your OTP, PIN or password. Your bank will never need you to reveal these secrets in a chat or phone call.</p><div className="ss-safety-foot"><LockKeyhole size={14}/> Keep your codes private. Always.</div></section></div>
          </>}

          {active === "checker" && <section className="ss-checker-page"><div className="ss-page-heading"><div><span className="ss-eyebrow">SCAM INTELLIGENCE / CHECKER</span><h1>Let's check that <em>for you.</em></h1><p>Paste the suspicious content below. We’ll look for common scam patterns and explain what we find.</p></div><span className="ss-checker-badge"><Zap size={15}/> Instant pattern scan</span></div>
            <div className="ss-checker-layout"><div className="ss-panel ss-input-panel"><div className="ss-panel-head"><div><h3>What would you like to check?</h3><p>Choose the closest match to the content you received.</p></div><span className="ss-step">01 / 02</span></div><div className="ss-type-tabs"><button className={scanType === "message" ? "selected" : ""} onClick={() => setScanType("message")}><MessageSquareText size={16}/> Message</button><button className={scanType === "link" ? "selected" : ""} onClick={() => setScanType("link")}><Link2 size={16}/> Link / website</button><button className={scanType === "investment" ? "selected" : ""} onClick={() => setScanType("investment")}><Activity size={16}/> Offer</button></div><label className="ss-input-label" htmlFor="ss-content">{scanType === "link" ? "Paste the full website address" : scanType === "investment" ? "Paste the offer or investment details" : "Paste the message, phone number or conversation"}</label><textarea id="ss-content" value={content} onChange={e=>setContent(e.target.value)} placeholder={scanType === "link" ? "https://example.com/verify-account" : scanType === "investment" ? "Paste the job, investment, giveaway or money-making offer here…" : "Paste the SMS, WhatsApp message, phone number or suspicious request here…"} maxLength={12000}/><div className="ss-input-meta"><span>{content.length.toLocaleString()} / 12,000 characters</span><button onClick={()=>{setContent("");setResult(null);setError("");}}>Clear input</button></div><div className="ss-consent-note"><LockKeyhole size={15}/><span><b>Privacy first.</b> Your submitted text is analysed to produce this result. Raw content is not stored in your account history by this scanner. Avoid pasting passwords, OTPs or payment credentials.</span></div>{error && <div className="ss-error"><ShieldAlert size={16}/>{error}</div>}<button className="ss-primary ss-scan-button" disabled={loading || content.trim().length < 5} onClick={runScan}>{loading ? <><span className="ss-spinner"/> Checking patterns…</> : <><ScanLine size={17}/> Analyse for scam signals <ArrowRight size={16}/></>}</button><p className="ss-disclaimer">Automated checks are guidance, not a guarantee. A low score does not prove that something is safe.</p></div>
              <div className="ss-panel ss-result-panel">{result ? <><div className="ss-panel-head"><div><span className="ss-eyebrow">YOUR SCAN RESULT</span><h3>Risk assessment</h3></div><span className="ss-result-time"><Clock3 size={13}/> Just now</span></div><div className={`ss-risk-meter ${result.level}`}><div className="ss-risk-ring" style={{"--score": result.score} as React.CSSProperties}><div><b>{result.score}</b><small>/ 100</small></div></div><div><span className="ss-risk-label">{riskLabel}</span><h2>{result.level === "high" ? "Be very careful." : result.level === "medium" ? "Pause and verify." : "No major signals found."}</h2><p>{result.summary}</p></div></div><div className="ss-verdict-row"><span>SCAMSHIELD VERDICT</span><b>{result.level === "high" ? "Potential scam" : result.level === "medium" ? "Suspicious" : "Lower risk"}</b></div><div className="ss-signals"><h4>What we noticed ({result.signals.length})</h4>{result.signals.length ? result.signals.map((s,i)=><div className="ss-signal" key={s.title+i}><span className={`ss-signal-dot ${s.severity}`}/><span><b>{s.title}</b><small>{s.detail}</small></span></div>) : <p className="ss-no-signals">No common warning patterns were detected in this content. That is not proof of legitimacy.</p>}</div><div className="ss-next-steps"><h4>What you should do next</h4>{result.recommendations.map((r,i)=><div key={i}><Check size={15}/>{r}</div>)}</div><p className="ss-result-disclaimer">This is an automated screening result, not a definitive finding about a person or organisation.</p></> : <div className="ss-empty-result"><div className="ss-empty-art"><div className="ss-empty-orbit"/><ShieldCheck size={54}/></div><span className="ss-eyebrow">YOUR RESULTS WILL APPEAR HERE</span><h3>Clarity before you click.</h3><p>Run a scan to see a risk score, clear warning signs and practical next steps.</p><div className="ss-empty-checks"><span><Check size={14}/> Message patterns</span><span><Check size={14}/> Suspicious links</span><span><Check size={14}/> Payment pressure</span></div></div>}</div></div>
          </section>}

          {active === "library" && <><div className="ss-page-heading"><div><span className="ss-eyebrow">SCAM AWARENESS CENTRE</span><h1>Know the tricks.<br/><em>Protect your people.</em></h1><p>Short, practical guides to fraud patterns affecting people across Nigeria and Africa.</p></div></div><div className="ss-library-grid">{guides.map((g,i)=><article className="ss-panel ss-library-card" key={g.title}><span className={`ss-guide-index ${g.color}`}>0{i+1}</span><span className="ss-eyebrow">{g.tag}</span><h3>{g.title}</h3><p>{g.body}</p><button onClick={() => openChecker("message")}>Check a suspicious message <ArrowRight size={14}/></button></article>)}</div><div className="ss-info-banner"><ShieldCheck size={22}/><span><b>Remember: scammers create pressure.</b><small>Take a breath, verify through an official channel, and never share your secret codes.</small></span></div></>}

          {active === "reports" && <div className="ss-page-heading"><div><span className="ss-eyebrow">COMMUNITY INTELLIGENCE</span><h1>Scams are easier to stop <em>together.</em></h1><p>Community reports will show verified, moderated scam patterns—not unverified accusations about individuals.</p></div></div>}
          {active === "history" && <><div className="ss-page-heading"><div><span className="ss-eyebrow">YOUR RECENT ACTIVITY</span><h1>Scan <em>history.</em></h1><p>Results from this browser session only. Sign-in and synced history can be enabled later.</p></div></div><div className="ss-panel ss-history-panel">{history.length ? history.map((h,i)=><button key={i} className="ss-history-row" onClick={()=>{setResult(h);setActive("checker");}}><span className={`ss-history-icon ${h.level}`}><FileSearch size={17}/></span><span><b>{h.verdict}</b><small>{h.summary}</small></span><strong>{h.score}/100</strong><ChevronRight size={16}/></button>) : <div className="ss-empty-history"><History size={28}/><b>No scans in this session yet</b><p>Your recent checks will appear here.</p><button className="ss-primary" onClick={()=>openChecker()}>Start your first check <ArrowRight size={15}/></button></div>}</div></>}
          {active === "settings" && <><div className="ss-page-heading"><div><span className="ss-eyebrow">YOUR DATA, YOUR CHOICE</span><h1>Privacy & <em>settings.</em></h1><p>ScamShield is designed to collect as little personal information as possible.</p></div></div><div className="ss-panel ss-privacy-panel"><div><LockKeyhole size={22}/><span><b>Guest mode is active</b><small>No account is required to run a basic scam-pattern scan.</small></span></div><div><ShieldCheck size={22}/><span><b>Minimal scan storage</b><small>Raw pasted content is not written to your scan history by the local scanner.</small></span></div><div><Bell size={22}/><span><b>Alerts are not enabled</b><small>Connectors and notifications will require explicit opt-in before activation.</small></span></div><div><Upload size={22}/><span><b>Data deletion controls</b><small>Account-wide deletion will be available with account registration and synced history.</small></span></div></div></>}
          {notice && <div className="ss-toast" role="status">{notice}<button onClick={()=>setNotice("")}><X size={14}/></button></div>}
          <footer className="ss-footer"><span>© {new Date().getFullYear()} ScamShield. Built to help people stay safer online.</span><span><ShieldCheck size={13}/> Guidance, not a guarantee <span className="ss-footer-dot">•</span> Privacy first</span></footer>
        </div>
      </main>
    </div>
  );
}
