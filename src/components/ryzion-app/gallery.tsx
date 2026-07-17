import { motion } from "motion/react";
import { Layout } from "./shell";
import { PreviewBanner } from "./preview-banner";
import { Upload, Sparkles, Star, Heart, Download, Share2, Filter, Grid3x3, Layers, Image as ImageIcon } from "lucide-react";

const albums = [
  { name: "Aarav × Sneha · Haldi", count: 842, cover: "from-amber-300 via-orange-300 to-rose-400", starred: 46 },
  { name: "Rohan × Priya · Pre-wedding", count: 1204, cover: "from-rose-300 via-fuchsia-300 to-violet-400", starred: 88 },
  { name: "Dev × Ananya · Reception", count: 968, cover: "from-sky-300 via-indigo-300 to-violet-400", starred: 52 },
  { name: "Ishan × Riya · Engagement", count: 512, cover: "from-emerald-300 via-teal-300 to-cyan-400", starred: 31 },
  { name: "Vikram × Tara · Sangeet", count: 1476, cover: "from-fuchsia-300 via-pink-300 to-rose-400", starred: 104 },
  { name: "Kiran × Meera · Destination", count: 2318, cover: "from-teal-300 via-sky-300 to-blue-400", starred: 172 },
];

const gradients = [
  "from-rose-300 to-orange-300", "from-violet-400 to-indigo-500", "from-emerald-300 to-teal-400",
  "from-amber-300 to-rose-300", "from-sky-300 to-blue-400", "from-fuchsia-300 to-pink-400",
  "from-teal-300 to-cyan-400", "from-orange-300 to-rose-400", "from-indigo-400 to-violet-500",
  "from-rose-400 to-fuchsia-400", "from-lime-300 to-emerald-400", "from-blue-300 to-indigo-400",
];

export function GalleryPage() {
  return (
    <Layout activePath="/app/gallery" breadcrumb={["Studio", "Gallery"]}>
      
      <PreviewBanner />
<div className="mb-8 flex items-end justify-between">
        <div>
          <h1 className="text-4xl font-semibold tracking-tight">Gallery</h1>
          <p className="mt-2 text-sm text-white/50">7,320 photos · 214 GB used · AI culled 68% duplicates this month</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--op-line-strong)] bg-white/5 px-3 py-2 text-xs text-white/70"><Sparkles className="h-3.5 w-3.5 text-[var(--op-brand)]" />AI Cull</button>
          <button className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--op-line-strong)] bg-white/5 px-3 py-2 text-xs text-white/70"><Share2 className="h-3.5 w-3.5" />Share album</button>
          <button className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-medium text-black"><Upload className="h-3.5 w-3.5" />Upload</button>
        </div>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { label: "Total assets", value: "7,320", sub: "+412 this week" },
          { label: "Storage used", value: "214 GB", sub: "of 500 GB · R2 tier" },
          { label: "Client selects", value: "1,842", sub: "68% approved" },
          { label: "Delivery ready", value: "12", sub: "albums queued" },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-[var(--op-line-strong)] bg-white/[0.03] p-4 backdrop-blur-xl">
            <div className="text-[11px] uppercase tracking-widest text-white/40">{s.label}</div>
            <div className="mt-2 text-2xl font-semibold">{s.value}</div>
            <div className="mt-1 text-[11px] text-white/40">{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-medium text-white/80">Albums</h2>
        <div className="flex items-center gap-2 text-xs text-white/50">
          <button className="inline-flex items-center gap-1"><Filter className="h-3.5 w-3.5" />All</button>
          <button className="inline-flex items-center gap-1"><Grid3x3 className="h-3.5 w-3.5" />Grid</button>
        </div>
      </div>
      <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {albums.map((a, i) => (
          <motion.div key={a.name} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
            className="group relative overflow-hidden rounded-3xl border border-[var(--op-line-strong)] bg-white/[0.03] p-4 backdrop-blur-xl transition hover:border-white/20">
            <div className={`relative h-40 overflow-hidden rounded-2xl bg-gradient-to-br ${a.cover}`}>
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.35),transparent_60%)]" />
              <div className="absolute inset-0 grid grid-cols-3 gap-1 p-2">
                {Array.from({ length: 6 }).map((_, j) => (
                  <div key={j} className="rounded-md bg-white/10 backdrop-blur-sm" />
                ))}
              </div>
              <span className="absolute right-2 top-2 rounded-full bg-black/40 px-2 py-0.5 text-[10px] text-white backdrop-blur">{a.count}</span>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <div>
                <div className="text-sm font-medium">{a.name}</div>
                <div className="mt-0.5 flex items-center gap-2 text-[11px] text-white/40">
                  <span className="inline-flex items-center gap-1"><Star className="h-3 w-3 fill-amber-300 text-amber-300" />{a.starred}</span>
                  <span>·</span><span>Delivered</span>
                </div>
              </div>
              <div className="flex opacity-0 transition group-hover:opacity-100">
                <button className="rounded-lg p-1.5 text-white/60 hover:text-white"><Heart className="h-3.5 w-3.5" /></button>
                <button className="rounded-lg p-1.5 text-white/60 hover:text-white"><Download className="h-3.5 w-3.5" /></button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-medium text-white/80">Recent uploads · Rohan × Priya</h2>
        <button className="text-xs text-white/50 hover:text-white">View all →</button>
      </div>
      <div className="grid grid-cols-3 gap-2 md:grid-cols-6">
        {gradients.map((g, i) => (
          <motion.div key={i} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.02 }}
            className={`relative aspect-square overflow-hidden rounded-xl bg-gradient-to-br ${g}`}>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.4),transparent_60%)]" />
            {i % 4 === 0 && <Star className="absolute right-1.5 top-1.5 h-3.5 w-3.5 fill-amber-300 text-amber-300 drop-shadow" />}
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/60 to-transparent p-1.5">
              <span className="text-[9px] text-white/80">IMG_{2481 + i}</span>
              <span className="rounded bg-white/20 px-1 text-[9px] text-white backdrop-blur">RAW</span>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-[var(--op-brand)]/30 bg-[var(--op-brand)]/5 p-5">
          <div className="flex items-center gap-2 text-sm font-medium"><Sparkles className="h-4 w-4 text-[var(--op-brand)]" />AI Highlight Reel ready</div>
          <p className="mt-2 text-xs leading-relaxed text-white/60">We picked 84 hero shots from Rohan × Priya using face grouping, eye-open detection and emotion scoring. Preview before delivery.</p>
          <button className="mt-3 rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-black">Preview reel</button>
        </div>
        <div className="rounded-2xl border border-[var(--op-line-strong)] bg-white/[0.03] p-5 backdrop-blur-xl">
          <div className="flex items-center gap-2 text-sm font-medium"><Layers className="h-4 w-4 text-white/70" />Storage optimization</div>
          <p className="mt-2 text-xs leading-relaxed text-white/60">Move 1,204 archived RAWs (48 GB) to cold tier. Saves ₹1,240/mo. Serves at 3× cost only on client access.</p>
          <button className="mt-3 rounded-lg border border-[var(--op-line-strong)] bg-white/5 px-3 py-1.5 text-xs">Auto-tier</button>
        </div>
      </div>
    </Layout>
  );
}
