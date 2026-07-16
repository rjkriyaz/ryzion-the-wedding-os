import { motion } from "motion/react";
import { Layout } from "./shell";
import { TrendingUp, Sparkles, Download, ArrowUpRight, ArrowDownRight } from "lucide-react";

const kpis = [
  { label: "Revenue", value: "₹1.24Cr", trend: "+18.4%", up: true, tint: "from-emerald-400 to-teal-300" },
  { label: "Bookings", value: "42", trend: "+9", up: true, tint: "from-[var(--op-brand)] to-purple-400" },
  { label: "Avg. deal size", value: "₹2.95L", trend: "+₹32K", up: true, tint: "from-amber-300 to-rose-300" },
  { label: "Churn", value: "1.8%", trend: "−0.4%", up: false, tint: "from-rose-400 to-orange-300" },
];

const funnel = [
  { stage: "Inquiries", value: 428, width: 100 },
  { stage: "Qualified", value: 214, width: 72 },
  { stage: "Proposals", value: 96, width: 48 },
  { stage: "Won", value: 42, width: 24 },
];

const heatmap = Array.from({ length: 7 * 12 }, (_, i) => Math.random());

export function AnalyticsPage() {
  return (
    <Layout activePath="/app/analytics" breadcrumb={["Studio", "Analytics"]}>
      <div className="mb-8 flex items-end justify-between">
        <div>
          <h1 className="text-4xl font-semibold tracking-tight">Analytics</h1>
          <p className="mt-2 text-sm text-white/50">Last 90 days · updated 2m ago</p>
        </div>
        <div className="flex items-center gap-2">
          {["7d", "30d", "90d", "YTD"].map((r, i) => <button key={r} className={`rounded-xl px-3 py-2 text-xs ${i === 2 ? "bg-white text-black" : "border border-[var(--op-line-strong)] bg-white/5 text-white/60"}`}>{r}</button>)}
          <button className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--op-line-strong)] bg-white/5 px-3 py-2 text-xs"><Download className="h-3.5 w-3.5" />Export</button>
        </div>
      </div>

      <div className="mb-8 grid gap-4 md:grid-cols-4">
        {kpis.map((k, i) => (
          <motion.div key={k.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="relative overflow-hidden rounded-3xl border border-[var(--op-line-strong)] bg-white/[0.03] p-5 backdrop-blur-xl">
            <div className={`absolute -right-12 -top-12 h-32 w-32 rounded-full bg-gradient-to-br ${k.tint} opacity-15 blur-2xl`} />
            <div className="text-[11px] uppercase tracking-widest text-white/40">{k.label}</div>
            <div className="mt-2 text-3xl font-semibold">{k.value}</div>
            <div className={`mt-2 inline-flex items-center gap-1 text-xs ${k.up ? "text-emerald-300" : "text-rose-300"}`}>
              {k.up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}{k.trend}
            </div>
            <svg viewBox="0 0 100 30" className="mt-3 h-8 w-full">
              <polyline points="0,22 12,18 24,20 36,14 48,16 60,10 72,12 84,6 100,4" fill="none" stroke="url(#kg)" strokeWidth="1.5" />
              <defs><linearGradient id="kg"><stop offset="0" stopColor="var(--op-brand)" /><stop offset="1" stopColor="#a855f7" /></linearGradient></defs>
            </svg>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="rounded-3xl border border-[var(--op-line-strong)] bg-white/[0.03] p-6 backdrop-blur-xl">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-medium">Revenue trend</h2>
            <div className="flex gap-3 text-[11px] text-white/50">
              <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[var(--op-brand)]" />This year</span>
              <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-white/30" />Last year</span>
            </div>
          </div>
          <svg viewBox="0 0 600 200" className="h-56 w-full">
            <defs>
              <linearGradient id="rg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--op-brand)" stopOpacity="0.4" /><stop offset="1" stopColor="var(--op-brand)" stopOpacity="0" /></linearGradient>
            </defs>
            {[0, 40, 80, 120, 160].map((y) => <line key={y} x1="0" x2="600" y1={y} y2={y} stroke="rgba(255,255,255,0.05)" />)}
            <path d="M0,160 L50,140 L100,150 L150,120 L200,130 L250,100 L300,90 L350,70 L400,80 L450,55 L500,40 L550,30 L600,20 L600,200 L0,200 Z" fill="url(#rg)" />
            <path d="M0,160 L50,140 L100,150 L150,120 L200,130 L250,100 L300,90 L350,70 L400,80 L450,55 L500,40 L550,30 L600,20" fill="none" stroke="var(--op-brand)" strokeWidth="2" />
            <path d="M0,170 L50,168 L100,155 L150,158 L200,145 L250,140 L300,130 L350,125 L400,120 L450,110 L500,105 L550,100 L600,95" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" strokeDasharray="4 3" />
          </svg>
          <div className="mt-3 flex justify-between text-[10px] text-white/40">
            {["Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun"].map((m) => <span key={m}>{m}</span>)}
          </div>
        </div>

        <div className="rounded-3xl border border-[var(--op-line-strong)] bg-white/[0.03] p-6 backdrop-blur-xl">
          <h2 className="mb-4 text-sm font-medium">Sales funnel</h2>
          <div className="space-y-3">
            {funnel.map((f, i) => (
              <div key={f.stage}>
                <div className="flex justify-between text-xs"><span className="text-white/70">{f.stage}</span><span className="text-white/50">{f.value}</span></div>
                <div className="mt-1.5 h-8 rounded-lg bg-white/5">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${f.width}%` }} transition={{ delay: i * 0.08, duration: 0.7 }}
                    className="h-full rounded-lg bg-gradient-to-r from-[var(--op-brand)] to-purple-500 shadow-[0_0_20px_rgba(91,127,255,0.3)]" />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5 rounded-xl border border-[var(--op-brand)]/30 bg-[var(--op-brand)]/8 p-3 text-[11px] leading-relaxed">
            <div className="inline-flex items-center gap-1.5 font-medium"><Sparkles className="h-3 w-3 text-[var(--op-brand)]" />Insight</div>
            <p className="mt-1 text-white/70">Qualified → Proposals conversion dipped 8%. Root cause: quotes emailed after 48h. Auto-quotes recommended.</p>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <div className="rounded-3xl border border-[var(--op-line-strong)] bg-white/[0.03] p-6 backdrop-blur-xl">
          <h2 className="mb-4 text-sm font-medium">Inquiry heatmap</h2>
          <div className="text-[10px] text-white/40 mb-2">Mon → Sun · 8am – 8pm</div>
          <div className="grid grid-cols-12 gap-1">
            {heatmap.map((v, i) => (
              <div key={i} className="aspect-square rounded-sm" style={{ backgroundColor: `rgba(91,127,255,${0.1 + v * 0.8})` }} />
            ))}
          </div>
        </div>
        <div className="rounded-3xl border border-[var(--op-line-strong)] bg-white/[0.03] p-6 backdrop-blur-xl">
          <h2 className="mb-4 text-sm font-medium">Revenue by source</h2>
          <div className="space-y-3">
            {[
              ["Marketplace", 48, "₹59.5L", "from-[var(--op-brand)] to-purple-500"],
              ["Referrals", 26, "₹32.2L", "from-rose-400 to-orange-300"],
              ["Instagram", 14, "₹17.4L", "from-emerald-400 to-teal-300"],
              ["Google Ads", 8, "₹9.9L", "from-amber-300 to-yellow-300"],
              ["Direct", 4, "₹5.0L", "from-sky-400 to-cyan-300"],
            ].map(([k, p, v, g]: any) => (
              <div key={k}>
                <div className="flex justify-between text-xs"><span>{k}</span><span className="text-white/60">{v} · {p}%</span></div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/5"><div className={`h-full bg-gradient-to-r ${g}`} style={{ width: `${p}%` }} /></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
