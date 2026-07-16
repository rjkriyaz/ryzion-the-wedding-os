import { motion } from "motion/react";
import { Layout } from "./shell";
import { Search, Star, MapPin, Sparkles, Camera, Music, Utensils, Flower2, Palette, Filter, TrendingUp, Verified } from "lucide-react";

const cats = [
  { icon: Camera, name: "Photographers", count: 428 },
  { icon: Utensils, name: "Caterers", count: 214 },
  { icon: Music, name: "DJs & Bands", count: 186 },
  { icon: Flower2, name: "Florists", count: 142 },
  { icon: Palette, name: "Decor", count: 264 },
];

const vendors = [
  { name: "Frame & Feather", cat: "Photography", city: "Chennai", price: "₹2.4L+", rating: 4.9, jobs: 128, tint: "from-rose-400 to-orange-300", pro: true },
  { name: "Petal & Vine", cat: "Florist", city: "Bengaluru", price: "₹80K+", rating: 4.8, jobs: 214, tint: "from-emerald-400 to-teal-300", pro: true },
  { name: "The Bass Room", cat: "DJ", city: "Mumbai", price: "₹1.2L+", rating: 4.7, jobs: 88, tint: "from-violet-400 to-indigo-300", pro: false },
  { name: "Kohl & Canvas", cat: "MUA", city: "Delhi", price: "₹60K+", rating: 5.0, jobs: 342, tint: "from-fuchsia-400 to-pink-300", pro: true },
  { name: "Feast Republic", cat: "Catering", city: "Hyderabad", price: "₹1,800/pl", rating: 4.6, jobs: 62, tint: "from-amber-300 to-rose-300", pro: false },
  { name: "Studio Aether", cat: "Decor", city: "Jaipur", price: "₹4.8L+", rating: 4.9, jobs: 104, tint: "from-sky-400 to-cyan-300", pro: true },
];

export function MarketplacePage() {
  return (
    <Layout activePath="/app/marketplace" breadcrumb={["Ryzion", "Marketplace"]}>
      <div className="relative mb-10 overflow-hidden rounded-3xl border border-[var(--op-line-strong)] bg-gradient-to-br from-[var(--op-brand)]/20 via-purple-500/10 to-rose-400/10 p-10 backdrop-blur-xl">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] backdrop-blur"><Sparkles className="h-3 w-3 text-[#a8bcff]" />2,418 verified vendors · 84 cities</div>
          <h1 className="mt-4 text-5xl font-semibold leading-tight tracking-tight">Every vendor <span className="italic text-white/60" style={{ fontFamily: "'Instrument Serif', serif" }}>your wedding</span> needs.</h1>
          <p className="mt-4 max-w-lg text-sm text-white/60">Curated by studios, rated by real couples. Book, pay and coordinate — all inside Ryzion.</p>
          <div className="mt-6 flex items-center gap-2 rounded-2xl border border-[var(--op-line-strong)] bg-black/30 p-2 backdrop-blur">
            <Search className="ml-2 h-4 w-4 text-white/40" />
            <input placeholder="Try 'candid photographer in Chennai under ₹3L'" className="flex-1 bg-transparent px-2 py-2 text-sm outline-none placeholder:text-white/30" />
            <button className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--op-line-strong)] bg-white/5 px-3 py-2 text-xs"><Filter className="h-3.5 w-3.5" />Filters</button>
            <button className="rounded-xl bg-white px-4 py-2 text-xs font-medium text-black">Search</button>
          </div>
        </div>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-5">
        {cats.map((c) => (
          <button key={c.name} className="group flex items-center gap-3 rounded-2xl border border-[var(--op-line-strong)] bg-white/[0.03] p-4 text-left backdrop-blur-xl transition hover:border-[var(--op-brand)]/40 hover:bg-[var(--op-brand)]/5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/5 text-white/70 group-hover:text-[var(--op-brand)]"><c.icon className="h-4 w-4" /></span>
            <div>
              <div className="text-xs font-medium">{c.name}</div>
              <div className="text-[10px] text-white/40">{c.count} verified</div>
            </div>
          </button>
        ))}
      </div>

      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-medium text-white/80">Featured vendors</h2>
        <div className="flex gap-2 text-[11px] text-white/50">
          {["All", "Trending", "New", "Ryzion Pro"].map((t, i) => <button key={t} className={`rounded-full px-3 py-1 ${i === 3 ? "bg-white text-black" : "border border-[var(--op-line-strong)]"}`}>{t}</button>)}
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {vendors.map((v, i) => (
          <motion.div key={v.name} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
            className="group overflow-hidden rounded-3xl border border-[var(--op-line-strong)] bg-white/[0.03] backdrop-blur-xl transition hover:border-white/20">
            <div className={`relative h-40 bg-gradient-to-br ${v.tint}`}>
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.35),transparent_60%)]" />
              <div className="absolute inset-x-0 top-0 flex items-center justify-between p-3">
                {v.pro ? <span className="inline-flex items-center gap-1 rounded-full bg-black/40 px-2 py-0.5 text-[10px] text-white backdrop-blur"><Verified className="h-3 w-3 text-[var(--op-brand)]" />Ryzion Pro</span> : <span />}
                <span className="inline-flex items-center gap-1 rounded-full bg-black/40 px-2 py-0.5 text-[10px] text-white backdrop-blur"><Star className="h-3 w-3 fill-amber-300 text-amber-300" />{v.rating}</span>
              </div>
            </div>
            <div className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <div className="font-medium">{v.name}</div>
                  <div className="mt-0.5 text-[11px] text-white/40">{v.cat} · <MapPin className="mb-0.5 inline h-3 w-3" />{v.city}</div>
                </div>
                <div className="text-right"><div className="text-sm font-semibold">{v.price}</div><div className="text-[10px] text-white/40">starting</div></div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-4 text-[11px] text-white/50">
                <span><TrendingUp className="mb-0.5 inline h-3 w-3" /> {v.jobs} weddings</span>
                <button className="rounded-lg bg-white px-3 py-1 text-[11px] font-medium text-black">Request quote</button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </Layout>
  );
}
