"use client";

import { useEffect, useMemo, useState } from "react";
import { createAuthClient } from "@neon/auth/next";
import { AppWindow, ArrowUpRight, Bookmark, Check, ChevronDown, CircleHelp, ExternalLink, Grid2X2, LayoutDashboard, Link2, ListFilter, Plus, Search, Settings2, ShieldCheck, Smartphone, Sparkles, Trash2, X } from "lucide-react";

const authClient = createAuthClient();

type WebApp = { id: string; name: string; url: string; category: string; color: string; createdAt: number };
const starterApps: WebApp[] = [
  { id: "mail", name: "Gmail", url: "https://mail.google.com", category: "Productivity", color: "#ea4335", createdAt: 1 },
  { id: "drive", name: "Google Drive", url: "https://drive.google.com", category: "Productivity", color: "#4285f4", createdAt: 2 },
  { id: "notion", name: "Notion", url: "https://www.notion.so", category: "Productivity", color: "#a3a3a3", createdAt: 3 },
  { id: "figma", name: "Figma", url: "https://www.figma.com", category: "Design", color: "#a259ff", createdAt: 4 }
];
const colors = ["#7c6cf2", "#16a6a1", "#e58a43", "#d35d8a", "#4d8be8", "#55a66e"];
function safeUrl(raw: string) {
  try { const u = new URL(raw.includes("://") ? raw : "https://" + raw); return ["http:", "https:"].includes(u.protocol) ? u.href : ""; } catch { return ""; }
}
export default function Home() {
  const [apps, setApps] = useState<WebApp[]>(starterApps);
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All apps");
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [group, setGroup] = useState("Productivity");
  const [active, setActive] = useState<WebApp | null>(null);
  const [notice, setNotice] = useState("");
  const [adminMode, setAdminMode] = useState(false);
  const [adminStats, setAdminStats] = useState<{totalApps:number;activeUsers:number}|null>(null);
  useEffect(() => { void (async () => { try { const res = await fetch("/api/apps"); if (res.ok) { const data = await res.json(); setApps(data.apps || []); } else if (res.status === 401) setNotice("Please sign in again."); } catch { setNotice("Could not load your saved apps."); } finally { setReady(true); } })(); }, []);
  const categories = useMemo(() => ["All apps", ...Array.from(new Set(apps.map(a => a.category)))], [apps]);
  const filtered = apps.filter(a => (category === "All apps" || a.category === category) && (a.name.toLowerCase().includes(query.toLowerCase()) || a.url.toLowerCase().includes(query.toLowerCase())));
  function addApp(e: React.FormEvent) {
    e.preventDefault(); const normalized = safeUrl(url);
    if (!name.trim() || !normalized) { setNotice("Enter an app name and a valid http/https URL."); return; }
    void (async () => { try { const res = await fetch("/api/apps", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:name.trim(),url:normalized,category:group})}); const data = await res.json(); if (!res.ok) throw new Error(data.error || "Could not save app."); setApps(prev => [data.app, ...prev]); setName(""); setUrl(""); setShowAdd(false); setNotice("App saved to your account."); } catch (err) { setNotice(err instanceof Error ? err.message : "Could not save app."); } })();
  }
  async function removeApp(id: string) { try { const res = await fetch("/api/apps",{method:"DELETE",headers:{"Content-Type":"application/json"},body:JSON.stringify({id})}); if (!res.ok) throw new Error("Could not remove app."); setApps(prev => prev.filter(a => a.id !== id)); if (active?.id === id) setActive(null); } catch { setNotice("Could not remove app."); } }
  async function loadAdmin() { try { const res=await fetch("/api/admin/apps"); const data=await res.json(); if(!res.ok) throw new Error(data.error || "Admin access denied."); setAdminMode(true); setAdminStats(data.stats); setNotice("Admin access verified."); } catch(err) { setNotice(err instanceof Error ? err.message : "Admin access denied."); } }
  async function signOut() { await authClient.signOut(); window.location.reload(); }
  return <main className="shell">
    <aside className="sidebar">
      <a className="brand" href="#"><span className="brand-mark"><Grid2X2 size={21}/></span><span>launch<span className="brand-light">deck</span></span></a>
      <div className="workspace"><div className="workspace-icon">S</div><div><b>My Workspace</b><small>Personal space</small></div><ChevronDown size={15}/></div>
      <div className="nav-label">WORKSPACE</div>
      <button className="nav-item selected"><LayoutDashboard size={18}/> Overview</button>
      <button className="nav-item" onClick={() => { setCategory("All apps"); setActive(null); }}><AppWindow size={18}/> My apps <span className="nav-count">{apps.length}</span></button>
      <button className="nav-item" onClick={() => setShowAdd(true)}><Bookmark size={18}/> Saved apps</button>
      <div className="nav-label category-label">CATEGORIES</div>
      {categories.slice(1).map(c => <button key={c} className={"nav-item " + (category === c ? "selected" : "")} onClick={() => setCategory(c)}><span className="category-dot"/> {c}</button>)}
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><CircleHelp size={17}/></div><b>Need a hand?</b><p>Some websites block embedded previews. Open them in a new tab instead.</p><a href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Frame-Options" target="_blank" rel="noreferrer">Learn more <ArrowUpRight size={12}/></a></div><button className="nav-item" onClick={loadAdmin}><ShieldCheck size={18}/> Admin panel</button><button className="nav-item" onClick={signOut}><Settings2 size={18}/> Sign out</button><div className="profile"><div className="avatar">S</div><div><b>My account</b><small>Signed-in workspace</small></div><ChevronDown size={15}/></div></div>
    </aside>
    <section className="main">
      <header className="topbar"><div className="crumb">Workspace <span>/</span> <b>{adminMode ? "Admin overview" : "Overview"}</b></div><div className="top-actions"><span className="status"><i/> {ready ? "Cloud workspace connected" : "Loading apps"}</span><button className="icon-btn" title="Help"><CircleHelp size={18}/></button><div className="avatar small">S</div></div></header>
      <div className="content">{adminMode && <div className="admin-banner"><div><b>Administrator dashboard</b><p>{adminStats?.totalApps ?? 0} saved apps · {adminStats?.activeUsers ?? 0} users with apps</p></div><button className="secondary-btn" onClick={()=>setAdminMode(false)}>Back to my apps</button></div>}
        <div className="welcome-row"><div><div className="eyebrow"><Sparkles size={13}/> YOUR PERSONAL APP SPACE</div><h1>Everything you need,<br/><em>one launch away.</em></h1><p className="subhead">Keep your favourite web apps organized and ready whenever you need them.</p></div><div className="welcome-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="art-tile tile-a"><Grid2X2/></div><div className="art-tile tile-b"><Link2/></div><div className="art-center"><AppWindow size={31}/></div><div className="art-tile tile-c"><Sparkles/></div></div></div>
        <div className="stats"><div className="stat-card"><span className="stat-icon purple"><AppWindow size={18}/></span><div><small>YOUR APPS</small><strong>{apps.length.toString().padStart(2,"0")}</strong></div><span className="stat-note">In your launchpad</span></div><div className="stat-card"><span className="stat-icon teal"><Grid2X2 size={18}/></span><div><small>CATEGORIES</small><strong>{categories.length - 1}</strong></div><span className="stat-note">Organized your way</span></div><div className="stat-card"><span className="stat-icon orange"><ShieldCheck size={18}/></span><div><small>YOUR DATA</small><strong>Private</strong></div><span className="stat-note">Saved on this device</span></div></div>
        <div className="section-head"><div><div className="eyebrow">QUICK ACCESS</div><h2>Your app collection <span>{apps.length}</span></h2><p>Launch a saved app or add a new one to your space.</p></div><button className="primary-btn" onClick={() => setShowAdd(true)}><Plus size={17}/> Add an app</button></div>
        <div className="toolbar"><div className="searchbox"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search your apps..."/></div><div className="filter-wrap"><ListFilter size={16}/><select value={category} onChange={e => setCategory(e.target.value)}>{categories.map(c => <option key={c}>{c}</option>)}</select></div><span className="view-label"><Grid2X2 size={16}/> Grid view</span></div>
        <div className="app-grid">{filtered.map(app => <article className="app-card" key={app.id}><div className="app-card-top"><div className="app-logo" style={{background: app.color}}>{app.name.slice(0,1).toUpperCase()}</div><button className="more-btn" title="Remove app" onClick={() => removeApp(app.id)}><Trash2 size={15}/></button></div><h3>{app.name}</h3><p className="app-url">{app.url.replace(/^https?:\/\//,"").replace(/\/$/,"")}</p><div className="app-card-bottom"><span className="tag">{app.category}</span><button className="launch-btn" onClick={() => setActive(app)}>Open app <ArrowUpRight size={14}/></button></div></article>)}
        {filtered.length === 0 && <div className="empty"><AppWindow size={27}/><b>No apps found</b><p>Try another search or add a new app.</p><button className="primary-btn" onClick={() => setShowAdd(true)}><Plus size={16}/> Add an app</button></div>}
        </div>
        <div className="footer-note"><ShieldCheck size={15}/> Your app collection is stored in your LaunchDeck account and syncs through the cloud database.</div>
      </div>
    </section>
    {showAdd && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setShowAdd(false); }}><form className="modal" onSubmit={addApp}><div className="modal-head"><div><div className="eyebrow">GROW YOUR COLLECTION</div><h2>Add a web app</h2></div><button type="button" className="icon-btn" onClick={() => setShowAdd(false)}><X size={19}/></button></div><label>App name<input autoFocus value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Canva" /></label><label>Website URL<input value={url} onChange={e => setUrl(e.target.value)} placeholder="https://www.example.com"/></label><label>Category<select value={group} onChange={e => setGroup(e.target.value)}>{["Productivity","Design","Development","Education","Entertainment","Business","Other"].map(c => <option key={c}>{c}</option>)}</select></label><div className="modal-hint"><ShieldCheck size={15}/> Only http and https links are accepted.</div><div className="modal-actions"><button type="button" className="secondary-btn" onClick={() => setShowAdd(false)}>Cancel</button><button className="primary-btn" type="submit"><Plus size={16}/> Add to launchpad</button></div></form></div>}
    {active && <div className="modal-backdrop viewer-backdrop"><div className="viewer"><div className="viewer-head"><div className="viewer-title"><span className="app-logo mini" style={{background:active.color}}>{active.name.slice(0,1)}</span><div><b>{active.name}</b><small>{active.url}</small></div></div><div className="viewer-actions"><a className="secondary-btn" href={active.url} target="_blank" rel="noreferrer">Open in new tab <ExternalLink size={14}/></a><button className="icon-btn" onClick={() => setActive(null)}><X size={19}/></button></div></div><div className="frame-wrap"><iframe src={active.url} title={active.name} referrerPolicy="strict-origin-when-cross-origin" sandbox="allow-forms allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox" onError={() => setNotice("This website does not allow embedded previews. Use Open in new tab.")}/><div className="frame-tip">If the preview is blank, this website may block embedding. <a href={active.url} target="_blank" rel="noreferrer">Open it separately <ExternalLink size={12}/></a></div></div></div></div>}
    {notice && <div className="toast"><Check size={16}/>{notice}<button onClick={() => setNotice("")}><X size={14}/></button></div>}
  </main>;
}