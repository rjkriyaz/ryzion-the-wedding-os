import { motion } from "motion/react";
import { Mail, Lock, ArrowRight, Sparkles, ShieldCheck, Fingerprint, Chrome } from "lucide-react";
import { useState } from "react";

export function LoginPage() {
  const [mode, setMode] = useState<"magic" | "password">("magic");
  return (
    <div className="min-h-screen bg-[#0a0a0b] text-white/90 antialiased selection:bg-[#5B7FFF]/30">
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute -top-40 left-1/3 h-[600px] w-[600px] rounded-full bg-[radial-gradient(closest-side,rgba(91,127,255,0.22),transparent)]" />
        <div className="absolute bottom-0 right-0 h-[500px] w-[500px] rounded-full bg-[radial-gradient(closest-side,rgba(168,85,247,0.18),transparent)]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:60px_60px]" />
      </div>

      <div className="relative grid min-h-screen lg:grid-cols-2">
        {/* Left — brand */}
        <div className="hidden flex-col justify-between border-r border-white/5 p-12 lg:flex">
          <div className="flex items-center gap-2 text-sm">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[13px] font-semibold text-black">R</span>
            <span className="font-medium">Ryzion</span>
            <span className="text-white/40">· Studio OS</span>
          </div>
          <div>
            <h1 className="text-5xl font-semibold leading-[1.05] tracking-tight">
              The operating system<br />for the wedding<br /><span className="italic text-white/60" style={{ fontFamily: "'Instrument Serif', serif" }}>industry.</span>
            </h1>
            <p className="mt-6 max-w-md text-sm text-white/50">
              CRM, projects, galleries, invoices, invitations and AI — one login for every wedding studio in India.
            </p>
            <div className="mt-8 flex items-center gap-6 text-xs text-white/40">
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5" />SOC 2 · ISO 27001</span>
              <span>·</span>
              <span>2,400+ studios</span>
              <span>·</span>
              <span>18M photos delivered</span>
            </div>
          </div>
          <div className="text-[11px] text-white/30">© 2026 Ryzion · Built for creators of forever moments.</div>
        </div>

        {/* Right — form */}
        <div className="flex items-center justify-center p-6 lg:p-12">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
            className="w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.04] p-8 backdrop-blur-2xl">
            <div className="mb-6 flex items-center gap-2 text-[11px] uppercase tracking-widest text-white/40">
              <Sparkles className="h-3 w-3 text-[#5B7FFF]" /> Welcome back
            </div>
            <h2 className="text-3xl font-semibold tracking-tight">Sign in to Ryzion</h2>
            <p className="mt-2 text-sm text-white/50">Use passkey, magic link or password — whichever you set up.</p>

            <div className="mt-6 grid grid-cols-2 gap-2">
              <button className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-xs font-medium hover:bg-white/10">
                <Chrome className="h-4 w-4" /> Google
              </button>
              <button className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-xs font-medium hover:bg-white/10">
                <Fingerprint className="h-4 w-4" /> Passkey
              </button>
            </div>

            <div className="my-6 flex items-center gap-3 text-[10px] uppercase tracking-widest text-white/30">
              <div className="h-px flex-1 bg-white/10" />or continue with email<div className="h-px flex-1 bg-white/10" />
            </div>

            <div className="flex rounded-xl border border-white/10 bg-white/[0.02] p-1 text-xs">
              <button onClick={() => setMode("magic")} className={`flex-1 rounded-lg py-1.5 ${mode === "magic" ? "bg-white text-black" : "text-white/60"}`}>Magic link</button>
              <button onClick={() => setMode("password")} className={`flex-1 rounded-lg py-1.5 ${mode === "password" ? "bg-white text-black" : "text-white/60"}`}>Password</button>
            </div>

            <div className="mt-5 space-y-3">
              <label className="block">
                <span className="text-[11px] text-white/50">Email</span>
                <div className="mt-1 flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2.5 focus-within:border-[#5B7FFF]/50">
                  <Mail className="h-4 w-4 text-white/40" />
                  <input placeholder="you@studio.com" className="flex-1 bg-transparent text-sm outline-none placeholder:text-white/30" />
                </div>
              </label>
              {mode === "password" && (
                <label className="block">
                  <span className="text-[11px] text-white/50">Password</span>
                  <div className="mt-1 flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2.5 focus-within:border-[#5B7FFF]/50">
                    <Lock className="h-4 w-4 text-white/40" />
                    <input type="password" placeholder="••••••••" className="flex-1 bg-transparent text-sm outline-none placeholder:text-white/30" />
                  </div>
                </label>
              )}
            </div>

            <button className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white py-2.5 text-sm font-medium text-black transition hover:bg-white/90">
              {mode === "magic" ? "Send magic link" : "Sign in"} <ArrowRight className="h-4 w-4" />
            </button>

            <div className="mt-5 flex items-center justify-between text-[11px] text-white/40">
              <button className="hover:text-white/70">Forgot password?</button>
              <span>New here? <button className="text-white/80 hover:underline">Create workspace</button></span>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
