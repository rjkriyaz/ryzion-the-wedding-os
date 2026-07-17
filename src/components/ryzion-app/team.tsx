import { motion } from "motion/react";
import { Layout } from "./shell";
import { PreviewBanner } from "./preview-banner";
import { Users, Plus, Search, MapPin, Award, TrendingUp, Clock, CheckCircle2, XCircle, DollarSign, Calendar, Fingerprint } from "lucide-react";
import { useState } from "react";

const staff = [
  { name: "Ravi Iyer", role: "Lead Photographer", city: "Chennai", load: 92, jobs: 24, rating: 4.9, tint: "from-rose-400 to-orange-300", present: true },
  { name: "Neha Kumar", role: "Sr. Editor", city: "Bengaluru", load: 78, jobs: 42, rating: 4.8, tint: "from-violet-400 to-indigo-300", present: true },
  { name: "Arjun Jain", role: "Cinematographer", city: "Mumbai", load: 61, jobs: 18, rating: 4.9, tint: "from-emerald-400 to-teal-300", present: false },
  { name: "Kavya Menon", role: "Album Designer", city: "Chennai", load: 40, jobs: 32, rating: 5.0, tint: "from-sky-400 to-cyan-300", present: true },
  { name: "Rohit Verma", role: "Drone Operator", city: "Goa", load: 55, jobs: 14, rating: 4.7, tint: "from-fuchsia-400 to-pink-300", present: true },
];

const payroll = [
  { name: "Ravi Iyer", base: 85000, bonus: 12000, deduct: 8500, net: 88500 },
  { name: "Neha Kumar", base: 65000, bonus: 8000, deduct: 6200, net: 66800 },
  { name: "Arjun Jain", base: 72000, bonus: 4000, deduct: 6800, net: 69200 },
  { name: "Kavya Menon", base: 58000, bonus: 6000, deduct: 5600, net: 58400 },
  { name: "Rohit Verma", base: 48000, bonus: 3000, deduct: 4400, net: 46600 },
];

export function TeamPage() {
  const [tab, setTab] = useState<"staff" | "attendance" | "payroll">("staff");
  return (
    <Layout activePath="/app/team" breadcrumb={["Studio", "Team"]}>
      
      <PreviewBanner />
<div className="mb-6 flex items-end justify-between">
        <div>
          <h1 className="text-4xl font-semibold tracking-tight">Team</h1>
          <p className="mt-2 text-sm text-white/50">28 members · 22 present today · ₹18.4L monthly payroll</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 rounded-xl border border-[var(--op-line-strong)] bg-white/5 px-3 py-2 text-xs text-white/50"><Search className="h-3.5 w-3.5" />Find member…</div>
          <button className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-medium text-black"><Plus className="h-3.5 w-3.5" />Invite</button>
        </div>
      </div>

      <div className="mb-6 flex gap-1 rounded-2xl border border-[var(--op-line-strong)] bg-white/[0.03] p-1 text-xs">
        {(["staff", "attendance", "payroll"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`flex-1 rounded-xl py-2 capitalize ${tab === t ? "bg-white text-black" : "text-white/60 hover:text-white"}`}>{t}</button>
        ))}
      </div>

      {tab === "staff" && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {staff.map((s, i) => (
            <motion.div key={s.name} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
              className="group relative overflow-hidden rounded-3xl border border-[var(--op-line-strong)] bg-white/[0.03] p-5 backdrop-blur-xl transition hover:border-white/20">
              <div className={`absolute -right-12 -top-12 h-32 w-32 rounded-full bg-gradient-to-br ${s.tint} opacity-20 blur-2xl`} />
              <div className="relative flex items-start gap-3">
                <div className={`h-12 w-12 flex-shrink-0 rounded-2xl bg-gradient-to-br ${s.tint}`} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-sm font-medium">{s.name}<span className={`h-1.5 w-1.5 rounded-full ${s.present ? "bg-emerald-400" : "bg-white/20"}`} /></div>
                  <div className="text-[11px] text-white/50">{s.role}</div>
                  <div className="mt-1 text-[10px] text-white/40"><MapPin className="mb-0.5 mr-0.5 inline h-2.5 w-2.5" />{s.city}</div>
                </div>
                <div className="text-right text-[10px] text-white/50"><Award className="mb-0.5 ml-auto h-3 w-3 text-amber-300" />{s.rating}</div>
              </div>
              <div className="mt-5">
                <div className="flex items-center justify-between text-[11px] text-white/50"><span>Workload</span><span className="text-white/80">{s.load}%</span></div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/5">
                  <div className={`h-full rounded-full bg-gradient-to-r ${s.tint}`} style={{ width: `${s.load}%` }} />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3 text-[11px] text-white/50">
                <span><TrendingUp className="mb-0.5 mr-1 inline h-3 w-3" />{s.jobs} weddings</span>
                <button className="rounded-lg border border-[var(--op-line-strong)] px-2 py-0.5 text-[10px]">Profile →</button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {tab === "attendance" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {[["Present", 22, "text-emerald-300"], ["On leave", 3, "text-amber-300"], ["Late", 2, "text-rose-300"], ["On shoot", 8, "text-[#a8bcff]"]].map(([k, v, c]: any) => (
              <div key={k} className="rounded-2xl border border-[var(--op-line-strong)] bg-white/[0.03] p-5 backdrop-blur-xl">
                <div className="text-[11px] uppercase tracking-widest text-white/40">{k}</div>
                <div className={`mt-2 text-3xl font-semibold ${c}`}>{v}</div>
              </div>
            ))}
          </div>
          <div className="rounded-3xl border border-[var(--op-line-strong)] bg-white/[0.03] p-5 backdrop-blur-xl">
            <h2 className="mb-4 inline-flex items-center gap-2 text-sm font-medium"><Fingerprint className="h-4 w-4" />Today's log · Oct 16</h2>
            <div className="space-y-2">
              {staff.map((s) => (
                <div key={s.name} className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-3">
                  <div className={`h-8 w-8 rounded-lg bg-gradient-to-br ${s.tint}`} />
                  <div className="flex-1"><div className="text-sm">{s.name}</div><div className="text-[10px] text-white/40">{s.role}</div></div>
                  <div className="flex items-center gap-4 text-[11px] text-white/60">
                    <span>In · 09:12</span><span>Out · —</span>
                    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 ${s.present ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-200" : "border-amber-400/30 bg-amber-400/10 text-amber-200"}`}>
                      {s.present ? <><CheckCircle2 className="h-3 w-3" />Present</> : <><XCircle className="h-3 w-3" />On leave</>}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "payroll" && (
        <div className="overflow-hidden rounded-3xl border border-[var(--op-line-strong)] bg-white/[0.03] backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-white/5 px-5 py-4">
            <div>
              <h2 className="text-sm font-medium">October 2026 · Payroll</h2>
              <div className="mt-0.5 text-[11px] text-white/40">Cutoff Oct 25 · Payout Nov 1 via Razorpay Payouts</div>
            </div>
            <div className="flex items-center gap-2">
              <button className="rounded-xl border border-[var(--op-line-strong)] bg-white/5 px-3 py-2 text-xs">Export</button>
              <button className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-medium text-black"><DollarSign className="h-3.5 w-3.5" />Run payroll</button>
            </div>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-white/[0.02] text-[11px] uppercase tracking-widest text-white/40">
              <tr><th className="px-5 py-3 text-left font-medium">Member</th><th className="px-5 py-3 text-right font-medium">Base</th><th className="px-5 py-3 text-right font-medium">Bonus</th><th className="px-5 py-3 text-right font-medium">Deductions</th><th className="px-5 py-3 text-right font-medium">Net pay</th></tr>
            </thead>
            <tbody>
              {payroll.map((p) => (
                <tr key={p.name} className="border-t border-white/5">
                  <td className="px-5 py-3 font-medium">{p.name}</td>
                  <td className="px-5 py-3 text-right text-white/70">₹{p.base.toLocaleString("en-IN")}</td>
                  <td className="px-5 py-3 text-right text-emerald-300">+₹{p.bonus.toLocaleString("en-IN")}</td>
                  <td className="px-5 py-3 text-right text-rose-300">−₹{p.deduct.toLocaleString("en-IN")}</td>
                  <td className="px-5 py-3 text-right font-semibold">₹{p.net.toLocaleString("en-IN")}</td>
                </tr>
              ))}
              <tr className="border-t border-[var(--op-line-strong)] bg-white/[0.02]">
                <td className="px-5 py-3 text-xs uppercase tracking-widest text-white/40">Total</td>
                <td colSpan={3} />
                <td className="px-5 py-3 text-right text-lg font-semibold">₹{payroll.reduce((a, b) => a + b.net, 0).toLocaleString("en-IN")}</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  );
}
