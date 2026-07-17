import { motion } from "motion/react";
import { Layout } from "./shell";
import { PreviewBanner } from "./preview-banner";
import { Sparkles, Type, Image as ImageIcon, Music, Send, Eye, Copy, Palette, Wand2, QrCode, Languages } from "lucide-react";

const templates = [
  { name: "Marigold", tint: "from-amber-300 via-orange-300 to-rose-400", font: "Instrument Serif" },
  { name: "Midnight", tint: "from-indigo-500 via-violet-500 to-fuchsia-500", font: "Fraunces" },
  { name: "Coastal", tint: "from-sky-300 via-teal-300 to-emerald-400", font: "Playfair" },
  { name: "Ivory", tint: "from-stone-100 via-amber-50 to-rose-50", font: "Cormorant" },
];

export function InvitesPage() {
  return (
    <Layout activePath="/app/invites" breadcrumb={["Studio", "Invitation Builder"]}>
      
      <PreviewBanner />
<div className="mb-6 flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Invitation Builder</h1>
          <p className="mt-1 text-xs text-white/50">Aarav × Sneha · Draft v4 · Autosaved</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs"><Eye className="h-3.5 w-3.5" />Preview</button>
          <button className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs"><Copy className="h-3.5 w-3.5" />Duplicate</button>
          <button className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-medium text-black"><Send className="h-3.5 w-3.5" />Send to 412</button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[240px_1fr_260px]">
        <div className="space-y-4">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-xl">
            <div className="mb-3 text-[11px] uppercase tracking-widest text-white/40">Templates</div>
            <div className="space-y-2">
              {templates.map((t, i) => (
                <button key={t.name} className={`flex w-full items-center gap-3 rounded-xl border p-2 text-left transition ${i === 0 ? "border-[#5B7FFF]/40 bg-[#5B7FFF]/5" : "border-white/5 bg-white/[0.02] hover:border-white/20"}`}>
                  <div className={`h-12 w-9 rounded-md bg-gradient-to-br ${t.tint}`} />
                  <div>
                    <div className="text-xs font-medium">{t.name}</div>
                    <div className="text-[10px] text-white/40">{t.font}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-xl">
            <div className="mb-3 text-[11px] uppercase tracking-widest text-white/40">Elements</div>
            <div className="grid grid-cols-3 gap-2 text-[11px] text-white/70">
              {[["Text", Type], ["Image", ImageIcon], ["Music", Music], ["QR", QrCode], ["Lang", Languages], ["Motif", Palette]].map(([l, I]: any) => (
                <button key={l} className="flex flex-col items-center gap-1 rounded-lg border border-white/5 bg-white/[0.02] p-2 hover:border-[#5B7FFF]/40"><I className="h-3.5 w-3.5" />{l}</button>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/[0.02] p-6 backdrop-blur-xl">
          <div className="mx-auto max-w-[420px]">
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-200 via-orange-200 to-rose-200 p-10 text-center text-black shadow-2xl">
              <div className="absolute inset-x-6 top-6 flex justify-between text-[10px] tracking-[0.3em] text-black/50">
                <span>SAVE THE DATE</span><span>14 · 12 · 26</span>
              </div>
              <div className="mx-auto mt-14 h-16 w-16 rounded-full bg-black/10" />
              <div className="mt-6 text-[11px] tracking-[0.4em] text-black/50">WITH THE BLESSINGS OF FAMILIES</div>
              <h1 className="mt-4 text-5xl leading-tight" style={{ fontFamily: "'Instrument Serif', serif" }}>Aarav<br /><span className="italic text-black/60">&</span><br />Sneha</h1>
              <div className="mt-8 space-y-1 text-xs text-black/70">
                <div>Sunday, 14 December 2026</div>
                <div>ITC Grand Chola · Chennai</div>
              </div>
              <div className="mt-8 inline-flex items-center gap-2 rounded-full border border-black/20 px-4 py-1.5 text-[10px] tracking-widest">RSVP · aaravsneha.ryzion.site</div>
              <div className="pointer-events-none absolute -bottom-8 -right-8 h-40 w-40 rounded-full bg-rose-300/40 blur-3xl" />
            </motion.div>
            <div className="mt-4 flex justify-center gap-2 text-[10px] text-white/50">
              <span className="rounded-full bg-white/5 px-2 py-1">Front</span>
              <span className="rounded-full border border-white/10 px-2 py-1">Details</span>
              <span className="rounded-full border border-white/10 px-2 py-1">RSVP</span>
              <span className="rounded-full border border-white/10 px-2 py-1">Map</span>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-[#5B7FFF]/30 bg-[#5B7FFF]/8 p-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium"><Wand2 className="h-3.5 w-3.5 text-[#5B7FFF]" />AI Assist</div>
            <p className="mt-2 text-[11px] leading-relaxed text-white/70">Generate bilingual copy (Hindi + English), regenerate motifs from theme, or translate to Tamil/Telugu.</p>
            <div className="mt-3 flex flex-wrap gap-1.5 text-[10px]">
              {["Rewrite verse", "Add Hindi", "Match palette", "Voice invite"].map((c) => <button key={c} className="rounded-md border border-white/10 bg-white/5 px-2 py-1">{c}</button>)}
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-xl">
            <div className="mb-3 text-[11px] uppercase tracking-widest text-white/40">Delivery</div>
            <div className="space-y-2 text-xs">
              {[["WhatsApp", "412 recipients", true], ["Email", "384 recipients", true], ["SMS", "180 recipients", false], ["Printed PDF", "40 VIP", true]].map(([k, v, on]: any) => (
                <div key={k} className="flex items-center justify-between rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2">
                  <div><div>{k}</div><div className="text-[10px] text-white/40">{v}</div></div>
                  <span className={`h-4 w-7 rounded-full ${on ? "bg-emerald-400" : "bg-white/10"} relative`}><span className={`absolute top-0.5 h-3 w-3 rounded-full bg-white transition ${on ? "left-3.5" : "left-0.5"}`} /></span>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-xl">
            <div className="mb-2 text-[11px] uppercase tracking-widest text-white/40">Personalization</div>
            <p className="text-[11px] text-white/60">Auto-merge guest name, side (bride/groom), language preference and personalized RSVP QR into every send.</p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
