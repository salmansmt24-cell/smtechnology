"use client";

import { FormEvent, useEffect, useState } from "react";
import { createAuthClient } from "@neon/auth/next";
import { Grid2X2, LockKeyhole, Mail, UserRound, ArrowRight, LoaderCircle } from "lucide-react";

const authClient = createAuthClient();

export default function AuthGate({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function refresh() {
    try {
      const result = await authClient.getSession();
      setSession(result.data?.session ? result.data : result.data?.user ? result.data : null);
    } catch { setSession(null); }
    finally { setLoading(false); }
  }
  useEffect(() => { void refresh(); }, []);

  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      const result = mode === "signup"
        ? await authClient.signUp.email({ name: name.trim(), email: email.trim(), password })
        : await authClient.signIn.email({ email: email.trim(), password });
      if (result.error) throw new Error(result.error.message || "Authentication failed.");
      await refresh();
    } catch (err) { setError(err instanceof Error ? err.message : "Something went wrong."); }
    finally { setBusy(false); }
  }

  if (loading) return <div className="auth-loading"><LoaderCircle className="spin" size={28}/> Loading your workspace…</div>;
  if (session?.user) return <>{children}</>;

  return <main className="auth-screen">
    <section className="auth-card">
      <div className="auth-brand"><span><Grid2X2 size={22}/></span> launch<b>deck</b></div>
      <div className="auth-eyebrow">YOUR PERSONAL APP SPACE</div>
      <h1>{mode === "signin" ? "Welcome back." : "Create your workspace."}</h1>
      <p>Sign in to keep your apps synced across devices.</p>
      <form onSubmit={submit}>
        {mode === "signup" && <label><UserRound size={16}/><input value={name} onChange={e=>setName(e.target.value)} placeholder="Your name" required minLength={2}/></label>}
        <label><Mail size={16}/><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email address" required/></label>
        <label><LockKeyhole size={16}/><input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password (8+ characters)" required minLength={8}/></label>
        {error && <div className="auth-error">{error}</div>}
        <button className="auth-submit" disabled={busy}>{busy ? <LoaderCircle className="spin" size={17}/> : <>{mode === "signin" ? "Sign in" : "Create account"} <ArrowRight size={16}/></>}</button>
      </form>
      <div className="auth-switch">{mode === "signin" ? "New to LaunchDeck?" : "Already have an account?"} <button onClick={()=>{setMode(mode==="signin"?"signup":"signin");setError("");}}>{mode === "signin" ? "Create account" : "Sign in"}</button></div>
      <small className="auth-privacy">Your apps are private to your account.</small>
    </section>
  </main>;
}
