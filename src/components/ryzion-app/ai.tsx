import { motion } from "motion/react";
import { Layout } from "./shell";
import { PreviewBanner } from "./preview-banner";
import { Sparkles, Send, Wand2, Image as ImageIcon, FileText, Mic, MessageSquare, Zap, TrendingUp, Camera, Users } from "lucide-react";

const chats = [
  { from: "ai", text: "I've drafted a 14-day content plan for Aarav × Sneha's Instagram teaser. Want me to schedule?", tools: ["Content plan", "Schedule posts"] },
  { from: "user", text: "Show me which pre-wedding shots are album-worthy." },
  { from: "ai", text: "Culled 1,204 → 84 hero shots (emotion 0.82+, eyes open, sharpness 0.9+). Grouped by moment. Preview?", tools: ["Open selects", "Send to client"] },
];

const skills = [
  { icon: Camera, name: "AI Culling", body: "Score 10K photos in <60s. Auto-flag closed eyes, blur, duplicates." },
  { icon: ImageIcon, name: "Highlight Reel", body: "Auto-edit 90-second reel from any album with music sync." },
  { icon: FileText, name: "Contract Draft", body: "Draft custom wedding contracts from a brief. GST + T&C ready." },
  { icon: Users, name: "Lead Enrichment", body: "Enrich inbound leads with budget, dates, wedding style estimate." },
  { icon: MessageSquare, name: "Client Reply", body: "Draft on-brand WhatsApp replies in Hindi/English/Tamil." },
  { icon: Mic, name: "Voice-to-Brief", body: "Talk to Ryzion — turn a 2-min voice note into a project brief." },
];

export function AIPage() {
  return (
    <Layout activePath="/app/ai" breadcrumb={["Studio", "AI Copilot"]}>
      
      <PreviewBanner />
<div className="mb-8 flex items-end justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-[var(--op-brand)]/40 bg-[var(--op-brand)]/10 px-3 py-1 text-[11px] text-[#a8bcff]">
            <Sparkles className="h-3 w-3" />Ryzion Copilot · Gemini 3 Flash
          </div>
          <h1 className="text-4xl font-semibold tracking-tight">Your studio, on autopilot.</h1>
          <p className="mt-2 text-sm text-white/50">4,218 photos culled · 62 contracts drafted · 184 client replies this month</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="rounded-3xl border border-[var(--op-line-strong)] bg-white/[0.03] p-6 backdrop-blur-xl">
          <div className="space-y-4">
            {chats.map((c, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                className={`flex ${c.from === "user" ? "justify-end" : "gap-3"}`}>
                {c.from === "ai" && <div className="mt-1 inline-flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--op-brand)] to-purple-500"><Sparkles className="h-4 w-4 text-white" /></div>}
                <div className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm ${c.from === "user" ? "bg-white text-black" : "border border-[var(--op-line-strong)] bg-white/5 text-white/90"}`}>
                  <div>{c.text}</div>
                  {c.tools && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {c.tools.map((t) => <button key={t} className="rounded-lg border border-white/15 bg-white/10 px-2 py-1 text-[10px] hover:bg-white/20">{t}</button>)}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
          <div className="mt-6 rounded-2xl border border-[var(--op-line-strong)] bg-white/[0.02] p-2">
            <div className="mb-2 flex flex-wrap gap-1.5 px-2 text-[10px] text-white/50">
              {["Cull album", "Draft reply", "Plan timeline", "Generate quote"].map((s) => <button key={s} className="rounded-md border border-[var(--op-line-strong)] bg-white/5 px-2 py-0.5 hover:border-[var(--op-brand)]/40">{s}</button>)}
            </div>
            <div className="flex items-center gap-2 p-1">
              <Wand2 className="ml-2 h-4 w-4 text-[var(--op-brand)]" />
              <input placeholder="Ask Ryzion anything — 'summarize this week' or 'draft a follow-up to Meera'" className="flex-1 bg-transparent px-2 py-2 text-sm outline-none placeholder:text-white/30" />
              <button className="inline-flex items-center gap-1 rounded-xl bg-white px-3 py-2 text-xs font-medium text-black"><Send className="h-3 w-3" />Send</button>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--op-line-strong)] bg-white/[0.03] p-5 backdrop-blur-xl">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-medium">Usage</h2>
              <span className="text-[10px] text-white/40">This month</span>
            </div>
            <div className="space-y-3">
              {[["Culling credits", 68, "2,180 / 3,200"], ["Text tokens", 42, "1.2M / 3M"], ["Reels", 24, "12 / 50"]].map(([k, p, v]: any) => (
                <div key={k}>
                  <div className="flex justify-between text-[11px] text-white/60"><span>{k}</span><span>{v}</span></div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/5"><div className="h-full bg-gradient-to-r from-[var(--op-brand)] to-purple-500" style={{ width: `${p}%` }} /></div>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-[var(--op-line-strong)] bg-white/[0.03] p-5 backdrop-blur-xl">
            <h2 className="mb-3 inline-flex items-center gap-2 text-sm font-medium"><TrendingUp className="h-4 w-4" />Impact</h2>
            <div className="space-y-2 text-xs">
              {[["Hours saved", "184h"], ["Response time", "−72%"], ["Approval rate", "+18%"]].map(([k, v]) => (
                <div key={k} className="flex justify-between rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2">
                  <span className="text-white/60">{k}</span><span className="font-medium">{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="mb-4 text-sm font-medium text-white/80">AI skills</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {skills.map((s, i) => (
            <motion.div key={s.name} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
              className="group rounded-2xl border border-[var(--op-line-strong)] bg-white/[0.03] p-5 backdrop-blur-xl transition hover:border-[var(--op-brand)]/40">
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--op-brand)]/20 to-purple-500/20 text-[#a8bcff]"><s.icon className="h-4 w-4" /></div>
              <div className="mt-3 text-sm font-medium">{s.name}</div>
              <div className="mt-1 text-xs text-white/50">{s.body}</div>
              <button className="mt-3 inline-flex items-center gap-1 text-[11px] text-[#a8bcff]"><Zap className="h-3 w-3" />Run</button>
            </motion.div>
          ))}
        </div>
      </div>
    </Layout>
  );
}
