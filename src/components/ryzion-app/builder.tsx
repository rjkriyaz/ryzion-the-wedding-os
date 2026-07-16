import { motion } from "motion/react";
import { Layout } from "./shell";
import { Type, Image as ImageIcon, Square, Columns, Sparkles, Undo2, Redo2, Save, Globe, Monitor, Tablet, Smartphone, MousePointer2, Layers, Palette, Plus, Play } from "lucide-react";
import { useState } from "react";

const blocks = [
  { icon: Type, label: "Heading" }, { icon: Type, label: "Text" }, { icon: ImageIcon, label: "Image" },
  { icon: Columns, label: "Columns" }, { icon: Square, label: "Card" }, { icon: Play, label: "Video" },
];

const templates = [
  { name: "Aurora", tint: "from-rose-300 to-violet-400" },
  { name: "Monolith", tint: "from-zinc-300 to-zinc-500" },
  { name: "Meadow", tint: "from-emerald-300 to-teal-400" },
  { name: "Riviera", tint: "from-sky-300 to-indigo-400" },
];

export function BuilderPage() {
  const [device, setDevice] = useState<"d" | "t" | "m">("d");
  return (
    <Layout activePath="/app/builder" breadcrumb={["Studio", "Website Builder", "Aarav × Sneha"]}>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Website Builder</h1>
          <p className="mt-1 text-xs text-white/50">aaravsneha.ryzion.site · Autosaved 2s ago</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl border border-[var(--op-line-strong)] bg-white/5 p-1">
            <button className="rounded-lg p-1.5 text-white/60 hover:text-white"><Undo2 className="h-4 w-4" /></button>
            <button className="rounded-lg p-1.5 text-white/60 hover:text-white"><Redo2 className="h-4 w-4" /></button>
            <div className="mx-1 h-4 w-px bg-white/10" />
            <button onClick={() => setDevice("d")} className={`rounded-lg p-1.5 ${device === "d" ? "bg-white text-black" : "text-white/60"}`}><Monitor className="h-4 w-4" /></button>
            <button onClick={() => setDevice("t")} className={`rounded-lg p-1.5 ${device === "t" ? "bg-white text-black" : "text-white/60"}`}><Tablet className="h-4 w-4" /></button>
            <button onClick={() => setDevice("m")} className={`rounded-lg p-1.5 ${device === "m" ? "bg-white text-black" : "text-white/60"}`}><Smartphone className="h-4 w-4" /></button>
          </div>
          <button className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--op-line-strong)] bg-white/5 px-3 py-2 text-xs"><Save className="h-3.5 w-3.5" />Save</button>
          <button className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-medium text-black"><Globe className="h-3.5 w-3.5" />Publish</button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[220px_1fr_260px]">
        {/* Left — blocks */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--op-line-strong)] bg-white/[0.03] p-4 backdrop-blur-xl">
            <div className="mb-3 text-[11px] uppercase tracking-widest text-white/40">Blocks</div>
            <div className="grid grid-cols-2 gap-2">
              {blocks.map((b) => (
                <button key={b.label} className="flex flex-col items-center gap-1.5 rounded-xl border border-white/5 bg-white/[0.02] p-3 text-[11px] text-white/70 transition hover:border-[var(--op-brand)]/40 hover:bg-[var(--op-brand)]/5">
                  <b.icon className="h-4 w-4" />{b.label}
                </button>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-[var(--op-line-strong)] bg-white/[0.03] p-4 backdrop-blur-xl">
            <div className="mb-3 text-[11px] uppercase tracking-widest text-white/40">Templates</div>
            <div className="space-y-2">
              {templates.map((t) => (
                <button key={t.name} className="flex w-full items-center gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-2 text-left transition hover:border-white/20">
                  <div className={`h-10 w-14 rounded-lg bg-gradient-to-br ${t.tint}`} />
                  <div>
                    <div className="text-xs font-medium">{t.name}</div>
                    <div className="text-[10px] text-white/40">6 sections</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Center — canvas */}
        <div className="relative overflow-hidden rounded-3xl border border-[var(--op-line-strong)] bg-white/[0.02] p-4 backdrop-blur-xl">
          <div className="mb-3 flex items-center justify-between text-[11px] text-white/40">
            <span className="inline-flex items-center gap-1.5"><MousePointer2 className="h-3.5 w-3.5" />Hero section selected</span>
            <span>1440 × auto</span>
          </div>
          <motion.div layout className={`mx-auto overflow-hidden rounded-2xl border border-[var(--op-line-strong)] bg-white shadow-2xl ${device === "m" ? "max-w-[320px]" : device === "t" ? "max-w-[640px]" : "max-w-full"}`}>
            <div className="relative h-72 bg-gradient-to-br from-rose-200 via-orange-100 to-amber-100 text-black">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(255,255,255,0.6),transparent_60%)]" />
              <div className="absolute inset-x-0 top-0 flex items-center justify-between border-b border-black/5 p-4 text-[11px]">
                <span className="font-semibold">A & S</span>
                <div className="flex gap-4 text-black/60">Story · Events · RSVP · Gallery</div>
              </div>
              <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
                <div className="text-[11px] tracking-[0.3em] text-black/50">14 · 12 · 2026 · CHENNAI</div>
                <h2 className="mt-2 text-4xl font-semibold" style={{ fontFamily: "'Instrument Serif', serif" }}>Aarav <span className="italic text-black/60">&</span> Sneha</h2>
                <p className="mt-3 max-w-sm text-xs text-black/60">Two families, one story — and we'd be honored if you'd write the next page with us.</p>
                <button className="mt-4 rounded-full bg-black px-4 py-1.5 text-[11px] text-white">RSVP</button>
              </div>
              <div className="absolute inset-x-4 -bottom-1 h-2 rounded-t-md bg-[var(--op-brand)]/60 outline outline-2 outline-[var(--op-brand)]" />
            </div>
            <div className="border-t border-black/5 bg-white p-6 text-black">
              <div className="grid grid-cols-3 gap-4">
                {["Haldi · Dec 12", "Sangeet · Dec 13", "Wedding · Dec 14"].map((e) => (
                  <div key={e} className="rounded-xl border border-black/5 p-3 text-xs">
                    <div className="text-black/50">Event</div>
                    <div className="mt-1 font-medium">{e}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-4 gap-1 bg-white p-2">
              {["from-rose-300 to-orange-300", "from-violet-300 to-indigo-400", "from-emerald-300 to-teal-400", "from-amber-300 to-rose-300"].map((g, i) => (
                <div key={i} className={`aspect-square rounded-md bg-gradient-to-br ${g}`} />
              ))}
            </div>
          </motion.div>
        </div>

        {/* Right — inspector */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--op-line-strong)] bg-white/[0.03] p-4 backdrop-blur-xl">
            <div className="mb-3 flex items-center gap-2 text-[11px] uppercase tracking-widest text-white/40"><Layers className="h-3 w-3" />Layers</div>
            <div className="space-y-1 text-xs">
              {["Navigation", "Hero", "Events", "Gallery", "RSVP", "Footer"].map((l, i) => (
                <div key={l} className={`flex items-center justify-between rounded-lg px-2 py-1.5 ${i === 1 ? "bg-[var(--op-brand)]/15 text-[#a8bcff]" : "text-white/60 hover:bg-white/5"}`}>
                  <span>{l}</span><span className="text-[10px] opacity-60">Section</span>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-[var(--op-line-strong)] bg-white/[0.03] p-4 backdrop-blur-xl">
            <div className="mb-3 flex items-center gap-2 text-[11px] uppercase tracking-widest text-white/40"><Palette className="h-3 w-3" />Global styles</div>
            <div className="space-y-3 text-xs">
              <div>
                <div className="mb-1.5 text-white/50">Palette</div>
                <div className="flex gap-1.5">{["bg-rose-300", "bg-orange-200", "bg-amber-100", "bg-stone-900", "bg-white"].map((c) => <div key={c} className={`h-6 w-6 rounded-md ${c} ring-1 ring-white/10`} />)}</div>
              </div>
              <div>
                <div className="mb-1.5 text-white/50">Typography</div>
                <div className="rounded-lg border border-[var(--op-line-strong)] bg-white/[0.02] p-2">Instrument Serif · Inter</div>
              </div>
              <div>
                <div className="mb-1.5 text-white/50">Motion</div>
                <div className="flex gap-1.5">{["None", "Fade", "Slide", "Parallax"].map((m, i) => <button key={m} className={`rounded-md px-2 py-0.5 text-[10px] ${i === 2 ? "bg-white text-black" : "border border-[var(--op-line-strong)] text-white/70"}`}>{m}</button>)}</div>
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-[var(--op-brand)]/30 bg-[var(--op-brand)]/8 p-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium"><Sparkles className="h-3.5 w-3.5 text-[var(--op-brand)]" />AI Assistant</div>
            <p className="mt-2 text-[11px] leading-relaxed text-white/70">"Add a bilingual RSVP block with Hindi + English and a photo of the venue."</p>
            <button className="mt-3 inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-medium text-black"><Plus className="h-3 w-3" />Insert</button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
