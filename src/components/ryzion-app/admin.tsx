import { motion } from "motion/react";
import { Layout } from "./shell";
import { Shield, Users, Building2, AlertTriangle, TrendingUp, Search, Activity, Flag, Database, Server, CheckCircle2, XCircle, Eye } from "lucide-react";

const studios = [
  { name: "Kriya Studios", plan: "Enterprise", users: 42, mrr: "₹1,20,000", status: "Active", health: 98 },
  { name: "Frame & Feather", plan: "Pro", users: 12, mrr: "₹28,000", status: "Active", health: 91 },
  { name: "Vermilion House", plan: "Pro", users: 8, mrr: "₹28,000", status: "Trial", health: 74 },
  { name: "Studio Aether", plan: "Creator", users: 3, mrr: "₹8,400", status: "Active", health: 88 },
  { name: "Beloved Frames", plan: "Enterprise", users: 28, mrr: "₹1,20,000", status: "Overdue", health: 62 },
];

const audit = [
  { who: "ravi@kriya.co", act: "Impersonated user amit@frame.co", time: "2m ago", risk: "high" },
  { who: "system", act: "R2 bucket auto-tiered 48 GB → cold", time: "12m ago", risk: "low" },
  { who: "neha@vermilion.in", act: "Bulk deleted 214 photos", time: "38m ago", risk: "med" },
  { who: "billing", act: "Razorpay webhook: payment.failed (Beloved)", time: "1h ago", risk: "high" },
  { who: "system", act: "Deployed website v2.14.0", time: "3h ago", risk: "low" },
];

export function AdminPage() {
  return (
    <Layout activePath="/app/admin" breadcrumb={["Platform", "Admin"]}>
      <div className="mb-6 flex items-center gap-3">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/30 bg-rose-400/10 px-3 py-1 text-[11px] text-rose-200">
          <Shield className="h-3 w-3" />Privileged mode · SUPER_ADMIN
        </span>
        <span className="text-xs text-white/40">All actions logged · Session expires in 42m</span>
      </div>
      <div className="mb-8 flex items-end justify-between">
        <div>
          <h1 className="text-4xl font-semibold tracking-tight">Platform admin</h1>
          <p className="mt-2 text-sm text-white/50">2,412 studios · 18,204 users · ₹42.6L MRR · 99.98% uptime</p>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/50">
          <Search className="h-3.5 w-3.5" /> Find studio, user, invoice…
        </div>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { icon: Building2, label: "Studios", value: "2,412", trend: "+38 this week", tint: "text-[#5B7FFF]" },
          { icon: Users, label: "Users", value: "18,204", trend: "+412 · MAU 84%", tint: "text-emerald-300" },
          { icon: TrendingUp, label: "MRR", value: "₹42.6L", trend: "+12.4% MoM", tint: "text-amber-300" },
          { icon: AlertTriangle, label: "Incidents", value: "3", trend: "1 P1 open", tint: "text-rose-300" },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl">
            <div className={`inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 ${s.tint}`}><s.icon className="h-4 w-4" /></div>
            <div className="mt-3 text-[11px] uppercase tracking-widest text-white/40">{s.label}</div>
            <div className="mt-1 text-2xl font-semibold">{s.value}</div>
            <div className="mt-1 text-[11px] text-white/50">{s.trend}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-white/5 px-5 py-4">
            <h2 className="text-sm font-medium">Studios</h2>
            <button className="text-xs text-white/50">Export CSV →</button>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-white/[0.02] text-[11px] uppercase tracking-widest text-white/40">
              <tr>
                <th className="px-5 py-3 text-left font-medium">Studio</th>
                <th className="px-5 py-3 text-left font-medium">Plan</th>
                <th className="px-5 py-3 text-left font-medium">Users</th>
                <th className="px-5 py-3 text-left font-medium">MRR</th>
                <th className="px-5 py-3 text-left font-medium">Health</th>
                <th className="px-5 py-3 text-left font-medium">Status</th>
                <th className="px-5 py-3 text-right font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {studios.map((s, i) => (
                <motion.tr key={s.name} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }} className="border-t border-white/5 hover:bg-white/[0.03]">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#5B7FFF] to-purple-500 text-[11px] font-semibold text-white">{s.name.slice(0, 1)}</span>
                      <span className="font-medium">{s.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-white/60">{s.plan}</td>
                  <td className="px-5 py-3 text-white/60">{s.users}</td>
                  <td className="px-5 py-3 text-white/80">{s.mrr}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-white/5">
                        <div className={`h-full ${s.health > 85 ? "bg-emerald-400" : s.health > 70 ? "bg-amber-300" : "bg-rose-400"}`} style={{ width: `${s.health}%` }} />
                      </div>
                      <span className="text-xs text-white/60">{s.health}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] ${s.status === "Active" ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-200" : s.status === "Trial" ? "border-[#5B7FFF]/30 bg-[#5B7FFF]/10 text-[#a8bcff]" : "border-rose-400/30 bg-rose-400/10 text-rose-200"}`}>{s.status}</span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-[10px] text-white/70 hover:border-[#5B7FFF]/40"><Eye className="h-3 w-3" />Impersonate</button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-6">
          <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl">
            <h2 className="mb-4 inline-flex items-center gap-2 text-sm font-medium"><Activity className="h-4 w-4" />Audit log</h2>
            <div className="space-y-3">
              {audit.map((a) => (
                <div key={a.act} className="flex items-start gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-3">
                  <span className={`mt-1 h-2 w-2 flex-shrink-0 rounded-full ${a.risk === "high" ? "bg-rose-400" : a.risk === "med" ? "bg-amber-300" : "bg-emerald-400"}`} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs text-white/80">{a.act}</div>
                    <div className="mt-0.5 text-[10px] text-white/40">{a.who} · {a.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl">
            <h2 className="mb-4 inline-flex items-center gap-2 text-sm font-medium"><Flag className="h-4 w-4" />Feature flags</h2>
            <div className="space-y-2 text-xs">
              {[["ai.gallery.cull", true], ["builder.v2", true], ["marketplace.payouts", false], ["r2.autotier", true]].map(([k, on]) => (
                <div key={k as string} className="flex items-center justify-between rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2">
                  <span className="font-mono text-[11px] text-white/70">{k}</span>
                  <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] ${on ? "bg-emerald-400/15 text-emerald-300" : "bg-white/5 text-white/40"}`}>
                    {on ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}{on ? "On" : "Off"}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl">
            <h2 className="mb-4 inline-flex items-center gap-2 text-sm font-medium"><Server className="h-4 w-4" />Infrastructure</h2>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              {[["API p95", "128ms"], ["DB (Neon)", "OK"], ["Redis", "OK"], ["R2 storage", "3.2 TB"], ["Cloudinary", "OK"], ["Razorpay", "OK"]].map(([k, v]) => (
                <div key={k} className="rounded-lg border border-white/5 bg-white/[0.02] p-2">
                  <div className="text-white/40">{k}</div>
                  <div className="mt-0.5 text-white/80">{v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
