import { motion } from "motion/react";
import { Mail, Lock, ArrowRight, Sparkles, ShieldCheck, Copy, CheckCircle2, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

const DEMO_USERS = [
  { label: "Platform Super Admin", email: "admin@eternalinvite.com", password: "Admin@12345", desc: "Every studio, tenant, plan & metric", god: true },
  { label: "Studio Owner", email: "studio@demo.com", password: "Studio@12345", desc: "Lens & Light Studios · Premium tier" },
  { label: "Studio Manager", email: "priya@demo.com", password: "Staff@12345", desc: "Priya Nair · runs the studio" },
  { label: "Photographer", email: "vikram@demo.com", password: "Staff@12345", desc: "Vikram Rao · Asha & Rohan shoot" },
  { label: "Editor", email: "suresh@demo.com", password: "Staff@12345", desc: "Suresh Kumar · trailer & color grade" },
  { label: "Client (Couple)", email: "couple@demo.com", password: "Couple@12345", desc: "Asha & Rohan · asha-weds-rohan" },
];

export function LoginPage({ initialMode = "login" }: { initialMode?: "login" | "forgot" | "reset" }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "forgot" | "reset">(initialMode);
  const [email, setEmail] = useState(DEMO_USERS[0].email);
  const [password, setPassword] = useState(DEMO_USERS[0].password);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [rememberMe, setRememberMe] = useState(true);
  const [seeded, setSeeded] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/public/seed-demo").then(() => setSeeded(true)).catch(() => setSeeded(true));
  }, []);

  async function signIn(e?: React.FormEvent) {
    e?.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) return setError(error.message);
    
    // Save email if rememberMe is enabled
    if (rememberMe) {
      localStorage.setItem("ryzion.remembered_email", email);
    } else {
      localStorage.removeItem("ryzion.remembered_email");
    }
    
    navigate({ to: "/app" });
  }

  async function quickLogin(u: typeof DEMO_USERS[number]) {
    setEmail(u.email);
    setPassword(u.password);
    setError(null);
    setMessage(null);
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email: u.email, password: u.password });
    setLoading(false);
    if (error) return setError(error.message);
    navigate({ to: "/app" });
  }

  async function handleForgotPassword(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);
    if (error) return setError(error.message);
    setMessage("Password reset link sent! Check your email.");
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) return setError(error.message);
    setMessage("Password reset successfully! Redirecting...");
    setTimeout(() => {
      navigate({ to: "/app" });
    }, 1500);
  }

  function copy(value: string) {
    navigator.clipboard.writeText(value);
    setCopied(value);
    setTimeout(() => setCopied(null), 1400);
  }

  useEffect(() => {
    const saved = localStorage.getItem("ryzion.remembered_email");
    if (saved) {
      setEmail(saved);
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-white/90 antialiased selection:bg-[#5B7FFF]/30">
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute -top-40 left-1/3 h-[600px] w-[600px] rounded-full bg-[radial-gradient(closest-side,rgba(91,127,255,0.22),transparent)]" />
        <div className="absolute bottom-0 right-0 h-[500px] w-[500px] rounded-full bg-[radial-gradient(closest-side,rgba(168,85,247,0.18),transparent)]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:60px_60px]" />
      </div>

      <div className="relative grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
        <div className="hidden flex-col justify-between border-r border-white/5 p-10 lg:flex xl:p-12">
          <div className="flex items-center gap-2 text-sm">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[13px] font-semibold text-black">R</span>
            <span className="font-medium">Ryzion</span>
            <span className="text-white/40">· Event OS</span>
          </div>

          <div className="max-w-xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[11px] uppercase tracking-widest text-white/50">
              <Sparkles className="h-3 w-3 text-[#5B7FFF]" /> Demo workspace {seeded ? "· ready" : "· preparing…"}
            </div>
            <h1 className="text-4xl font-semibold leading-[1.05] tracking-tight xl:text-5xl">
              Sign in as any role.<br />
              <span className="italic text-white/60" style={{ fontFamily: "'Instrument Serif', serif" }}>Platform demo accounts.</span>
            </h1>
            <p className="mt-4 max-w-md text-sm text-white/50">
              Pre-seeded logins mirroring a production tenant — Super admin, Studio owner, Manager, Photographer, Editor, and client portals.
            </p>

            <div className="mt-6 grid gap-2">
              {DEMO_USERS.map((u) => (
                <button
                  key={u.email}
                  onClick={() => quickLogin(u)}
                  disabled={loading}
                  className="group flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-3.5 text-left transition hover:border-[#5B7FFF]/40 hover:bg-white/[0.06] disabled:opacity-50"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{u.label}</span>
                      {u.god && <span className="rounded bg-[#5B7FFF]/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#8FA7FF]">God mode</span>}
                    </div>
                    <div className="mt-0.5 truncate text-[12px] text-white/50">{u.email} · <span className="font-mono text-white/40">{u.password}</span></div>
                    <div className="mt-1 text-[11px] text-white/35">{u.desc}</div>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-white/40 opacity-0 transition group-hover:opacity-100">
                    Sign in <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4 text-[11px] text-white/30">
            <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5" />SOC 2 · ISO 27001</span>
            <span>·</span><span>2,400+ operators</span><span>·</span><span>18M files delivered</span>
          </div>
        </div>

        <div className="flex items-center justify-center p-6 lg:p-12">
          {mode === "login" && (
            <motion.form onSubmit={signIn} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
              className="w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.04] p-8 backdrop-blur-2xl">
              <div className="mb-6 flex items-center gap-2 text-[11px] uppercase tracking-widest text-white/40">
                <Sparkles className="h-3 w-3 text-[#5B7FFF]" /> Welcome back
              </div>
              <h2 className="text-3xl font-semibold tracking-tight">Sign in to Ryzion</h2>
              <p className="mt-2 text-sm text-white/50">Pick a role on the left, or sign in with your credentials.</p>

              <div className="mt-6 space-y-3">
                <label className="block">
                  <span className="text-[11px] text-white/50">Email</span>
                  <div className="mt-1 flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2.5 focus-within:border-[#5B7FFF]/50">
                    <Mail className="h-4 w-4 text-white/40" />
                    <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@eventstudio.com"
                      className="flex-1 bg-transparent text-sm outline-none placeholder:text-white/30" />
                    <button type="button" onClick={() => copy(email)} className="text-white/30 hover:text-white/70">
                      {copied === email ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </label>
                <label className="block">
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] text-white/50">Password</span>
                    <button type="button" onClick={() => setMode("forgot")} className="text-[11px] text-[#5B7FFF] hover:underline">
                      Forgot password?
                    </button>
                  </div>
                  <div className="mt-1 flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2.5 focus-within:border-[#5B7FFF]/50">
                    <Lock className="h-4 w-4 text-white/40" />
                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                      className="flex-1 bg-transparent text-sm outline-none placeholder:text-white/30" />
                  </div>
                </label>
                
                <div className="flex items-center gap-2 pt-1">
                  <input type="checkbox" id="remember" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-white/20 bg-white/5 text-[#5B7FFF] focus:ring-0 focus:ring-offset-0" />
                  <label htmlFor="remember" className="text-xs text-white/60 select-none">Remember Me</label>
                </div>
              </div>

              {error && <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-[12px] text-red-300">{error}</div>}

              <button type="submit" disabled={loading}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white py-2.5 text-sm font-medium text-black transition hover:bg-white/90 disabled:opacity-60">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Sign in <ArrowRight className="h-4 w-4" /></>}
              </button>
            </motion.form>
          )}

          {mode === "forgot" && (
            <motion.form onSubmit={handleForgotPassword} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
              className="w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.04] p-8 backdrop-blur-2xl">
              <div className="mb-6 flex items-center gap-2 text-[11px] uppercase tracking-widest text-white/40">
                <Sparkles className="h-3 w-3 text-[#5B7FFF]" /> Security Check
              </div>
              <h2 className="text-3xl font-semibold tracking-tight">Reset Password</h2>
              <p className="mt-2 text-sm text-white/50">Enter your email and we'll send you a password recovery link.</p>

              <div className="mt-6 space-y-3">
                <label className="block">
                  <span className="text-[11px] text-white/50">Email</span>
                  <div className="mt-1 flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2.5 focus-within:border-[#5B7FFF]/50">
                    <Mail className="h-4 w-4 text-white/40" />
                    <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@eventstudio.com"
                      className="flex-1 bg-transparent text-sm outline-none placeholder:text-white/30" />
                  </div>
                </label>
              </div>

              {error && <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-[12px] text-red-300">{error}</div>}
              {message && <div className="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-[12px] text-emerald-300">{message}</div>}

              <button type="submit" disabled={loading}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white py-2.5 text-sm font-medium text-black transition hover:bg-white/90 disabled:opacity-60">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Send reset link <ArrowRight className="h-4 w-4" /></>}
              </button>

              <button type="button" onClick={() => setMode("login")} className="mt-4 w-full text-center text-xs text-white/40 hover:text-white/80">
                Back to Sign in
              </button>
            </motion.form>
          )}

          {mode === "reset" && (
            <motion.form onSubmit={handleResetPassword} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
              className="w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.04] p-8 backdrop-blur-2xl">
              <div className="mb-6 flex items-center gap-2 text-[11px] uppercase tracking-widest text-white/40">
                <Sparkles className="h-3 w-3 text-[#5B7FFF]" /> Security Check
              </div>
              <h2 className="text-3xl font-semibold tracking-tight">Set New Password</h2>
              <p className="mt-2 text-sm text-white/50">Please choose a secure new password for your account.</p>

              <div className="mt-6 space-y-3">
                <label className="block">
                  <span className="text-[11px] text-white/50">New Password</span>
                  <div className="mt-1 flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2.5 focus-within:border-[#5B7FFF]/50">
                    <Lock className="h-4 w-4 text-white/40" />
                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Choose a password"
                      className="flex-1 bg-transparent text-sm outline-none placeholder:text-white/30" />
                  </div>
                </label>
              </div>

              {error && <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-[12px] text-red-300">{error}</div>}
              {message && <div className="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-[12px] text-emerald-300">{message}</div>}

              <button type="submit" disabled={loading}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white py-2.5 text-sm font-medium text-black transition hover:bg-white/90 disabled:opacity-60">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Save new password <ArrowRight className="h-4 w-4" /></>}
              </button>
            </motion.form>
          )}
        </div>
      </div>
    </div>
  );
}
