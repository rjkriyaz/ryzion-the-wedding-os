import { motion } from "motion/react";
import { Layout } from "./shell";
import { HardDrive, Cloud, Snowflake, Zap, TrendingDown, Sparkles, Image as ImageIcon, FileVideo, FileArchive, ArrowRightLeft } from "lucide-react";

const buckets = [
  { name: "Hot · R2", desc: "Active projects", size: 84, cost: 4200, tint: "from-rose-400 to-orange-300", icon: Zap },
  { name: "Warm · B2", desc: "Delivered <90d", size: 96, cost: 2100, tint: "from-amber-300 to-yellow-300", icon: Cloud },
  { name: "Cold · Bunny", desc: "Archived >90d", size: 34, cost: 340, tint: "from-sky-400 to-cyan-300", icon: Snowflake },
];

const files = [
  { icon: ImageIcon, name: "Aarav-Sneha_Haldi_RAW", size: "42 GB", tier: "Hot", saved: "—" },
  { icon: FileVideo, name: "Rohan-Priya_Sangeet_4K", size: "128 GB", tier: "Hot", saved: "—" },
  { icon: ImageIcon, name: "Dev-Ananya_Reception_JPG", size: "18 GB", tier: "Warm", saved: "₹360/mo" },
  { icon: FileArchive, name: "Ishan-Riya_2024_Archive", size: "64 GB", tier: "Cold", saved: "₹2,240/mo" },
  { icon: FileVideo, name: "Kiran-Meera_Drone_Backup", size: "212 GB", tier: "Cold", saved: "₹7,420/mo" },
];

export function StoragePage() {
  return (
    <Layout activePath="/app/storage" breadcrumb={["Studio", "Storage"]}>
      <div className="mb-8 flex items-end justify-between">
        <div>
          <h1 className="text-4xl font-semibold tracking-tight">Storage</h1>
          <p className="mt-2 text-sm text-white/50">3.2 TB across 3 tiers · saving ₹18,240/mo with auto-tiering</p>
        </div>
        <button className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--op-brand)]/40 bg-[var(--op-brand)]/10 px-3 py-2 text-xs text-[#a8bcff]"><Sparkles className="h-3.5 w-3.5" />Optimize now</button>
      </div>

      <div className="mb-8 grid gap-4 md:grid-cols-3">
        {buckets.map((b, i) => (
          <motion.div key={b.name} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="relative overflow-hidden rounded-3xl border border-[var(--op-line-strong)] bg-white/[0.03] p-6 backdrop-blur-xl">
            <div className={`absolute -right-12 -top-12 h-40 w-40 rounded-full bg-gradient-to-br ${b.tint} opacity-20 blur-3xl`} />
            <div className="relative flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 text-sm font-medium"><b.icon className="h-4 w-4" />{b.name}</div>
                <div className="mt-0.5 text-[11px] text-white/40">{b.desc}</div>
              </div>
              <span className="rounded-full border border-[var(--op-line-strong)] bg-white/5 px-2 py-0.5 text-[10px]">Active</span>
            </div>
            <div className="mt-6 flex items-baseline gap-2">
              <span className="text-4xl font-semibold">{b.size}</span><span className="text-sm text-white/40">GB</span>
            </div>
            <div className="mt-2 text-xs text-white/50">₹{b.cost}/month</div>
            <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/5">
              <motion.div initial={{ width: 0 }} animate={{ width: `${(b.size / 250) * 100}%` }} transition={{ duration: 0.8 }}
                className={`h-full bg-gradient-to-r ${b.tint}`} />
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="overflow-hidden rounded-3xl border border-[var(--op-line-strong)] bg-white/[0.03] backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-white/5 px-5 py-4">
            <h2 className="text-sm font-medium">Largest assets</h2>
            <button className="text-xs text-white/50">Analytics →</button>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-white/[0.02] text-[11px] uppercase tracking-widest text-white/40">
              <tr><th className="px-5 py-3 text-left font-medium">File</th><th className="px-5 py-3 text-left font-medium">Size</th><th className="px-5 py-3 text-left font-medium">Tier</th><th className="px-5 py-3 text-left font-medium">Savings</th><th className="px-5 py-3"></th></tr>
            </thead>
            <tbody>
              {files.map((f) => (
                <tr key={f.name} className="border-t border-white/5 hover:bg-white/[0.03]">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2"><f.icon className="h-4 w-4 text-white/50" /><span className="font-mono text-xs">{f.name}</span></div>
                  </td>
                  <td className="px-5 py-3 text-white/60">{f.size}</td>
                  <td className="px-5 py-3">
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] ${f.tier === "Hot" ? "border-rose-400/30 bg-rose-400/10 text-rose-200" : f.tier === "Warm" ? "border-amber-300/30 bg-amber-300/10 text-amber-200" : "border-sky-400/30 bg-sky-400/10 text-sky-200"}`}>{f.tier}</span>
                  </td>
                  <td className="px-5 py-3 text-emerald-300">{f.saved}</td>
                  <td className="px-5 py-3 text-right"><button className="inline-flex items-center gap-1 rounded-lg border border-[var(--op-line-strong)] bg-white/5 px-2 py-1 text-[10px]"><ArrowRightLeft className="h-3 w-3" />Move</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-6">
          <div className="rounded-3xl border border-[var(--op-line-strong)] bg-white/[0.03] p-5 backdrop-blur-xl">
            <h2 className="mb-3 inline-flex items-center gap-2 text-sm font-medium"><TrendingDown className="h-4 w-4 text-emerald-300" />Cost savings</h2>
            <div className="text-3xl font-semibold">₹18,240<span className="text-sm font-normal text-white/50">/mo</span></div>
            <div className="mt-1 text-[11px] text-white/40">vs single-tier S3 baseline</div>
            <svg viewBox="0 0 300 60" className="mt-4 h-16 w-full">
              <defs><linearGradient id="g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#10b981" stopOpacity="0.4" /><stop offset="1" stopColor="#10b981" stopOpacity="0" /></linearGradient></defs>
              <path d="M0,50 L30,42 L60,44 L90,36 L120,28 L150,32 L180,24 L210,18 L240,20 L270,12 L300,8 L300,60 L0,60 Z" fill="url(#g)" />
              <path d="M0,50 L30,42 L60,44 L90,36 L120,28 L150,32 L180,24 L210,18 L240,20 L270,12 L300,8" fill="none" stroke="#10b981" strokeWidth="1.5" />
            </svg>
          </div>
          <div className="rounded-3xl border border-[var(--op-brand)]/30 bg-[var(--op-brand)]/8 p-5">
            <h2 className="inline-flex items-center gap-2 text-sm font-medium"><Sparkles className="h-4 w-4 text-[var(--op-brand)]" />AI recommendation</h2>
            <p className="mt-2 text-xs leading-relaxed text-white/70">Auto-convert 8,240 delivered JPGs to AVIF. Estimated savings: 62% on bandwidth, ₹4,800/mo on egress. No visible quality change.</p>
            <button className="mt-3 rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-black">Enable AVIF pipeline</button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
