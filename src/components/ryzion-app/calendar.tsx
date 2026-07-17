import { motion } from "motion/react";
import { Layout } from "./shell";
import { PreviewBanner } from "./preview-banner";
import { ChevronLeft, ChevronRight, Plus, Video, Camera, Users, MapPin } from "lucide-react";

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const events: Record<string, { title: string; time: string; type: string; color: string }[]> = {
  "2": [{ title: "Client onboard · Sneha", time: "10:00", type: "call", color: "bg-[var(--op-brand)]/25 text-[#a8bcff] border-[var(--op-brand)]/40" }],
  "5": [{ title: "Pre-wedding shoot · Priya", time: "06:30", type: "shoot", color: "bg-rose-400/20 text-rose-200 border-rose-400/30" }, { title: "Album review", time: "16:00", type: "meet", color: "bg-white/10 text-white/70 border-white/15" }],
  "9": [{ title: "Sangeet — Rohan × Priya", time: "18:00", type: "event", color: "bg-violet-400/25 text-violet-100 border-violet-400/40" }],
  "12": [{ title: "Venue recce — Meera", time: "11:00", type: "meet", color: "bg-emerald-400/25 text-emerald-100 border-emerald-400/40" }],
  "14": [{ title: "Wedding · Aarav × Sneha", time: "All day", type: "event", color: "bg-amber-300/25 text-amber-100 border-amber-300/40" }],
  "18": [{ title: "Team standup", time: "09:30", type: "meet", color: "bg-white/10 text-white/70 border-white/15" }],
  "22": [{ title: "Reception · Dev × Ananya", time: "19:00", type: "event", color: "bg-sky-400/25 text-sky-100 border-sky-400/40" }],
  "26": [{ title: "Delivery — Vikram album", time: "14:00", type: "delivery", color: "bg-fuchsia-400/20 text-fuchsia-100 border-fuchsia-400/30" }],
};

const timeline = [
  { time: "07:00", title: "Pre-wedding shoot — Priya & Rohan", loc: "Lodhi Garden", icon: Camera, tint: "from-rose-400 to-orange-300" },
  { time: "11:30", title: "Venue recce — Meera", loc: "ITC Grand, Goa", icon: MapPin, tint: "from-emerald-400 to-teal-300" },
  { time: "14:00", title: "Album review with Aarav family", loc: "Studio · Room 2", icon: Users, tint: "from-violet-400 to-indigo-300" },
  { time: "16:30", title: "Client call — Dev × Ananya", loc: "Zoom", icon: Video, tint: "from-sky-400 to-cyan-300" },
];

export function CalendarPage() {
  return (
    <Layout activePath="/app/calendar" breadcrumb={["Studio", "Calendar"]}>
      
      <PreviewBanner />
<div className="mb-8 flex items-end justify-between">
        <div>
          <h1 className="text-4xl font-semibold tracking-tight">October 2026</h1>
          <p className="mt-2 text-sm text-white/50">14 events this month · 3 weddings · 6 shoots · 5 client meetings</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl border border-[var(--op-line-strong)] bg-white/5 p-1">
            <button className="rounded-lg p-1.5 text-white/60 hover:text-white"><ChevronLeft className="h-4 w-4" /></button>
            <button className="rounded-lg px-2 py-1 text-xs text-white/70">Today</button>
            <button className="rounded-lg p-1.5 text-white/60 hover:text-white"><ChevronRight className="h-4 w-4" /></button>
          </div>
          {["Month", "Week", "Day", "Agenda"].map((v, i) => (
            <button key={v} className={`rounded-xl px-3 py-2 text-xs ${i === 0 ? "bg-white text-black" : "border border-[var(--op-line-strong)] bg-white/5 text-white/60"}`}>{v}</button>
          ))}
          <button className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-medium text-black"><Plus className="h-3.5 w-3.5" />Event</button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="overflow-hidden rounded-3xl border border-[var(--op-line-strong)] bg-white/[0.03] backdrop-blur-xl">
          <div className="grid grid-cols-7 border-b border-white/5 text-[11px] uppercase tracking-widest text-white/40">
            {days.map((d) => <div key={d} className="px-3 py-3">{d}</div>)}
          </div>
          <div className="grid grid-cols-7">
            {Array.from({ length: 35 }).map((_, i) => {
              const dayNum = i - 2;
              const inMonth = dayNum >= 1 && dayNum <= 31;
              const evts = events[String(dayNum)] ?? [];
              const isToday = dayNum === 16;
              return (
                <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.008 }}
                  className={`min-h-[112px] border-b border-r border-white/5 p-2 ${!inMonth ? "bg-white/[0.01] text-white/20" : ""}`}>
                  <div className={`mb-1 inline-flex h-6 w-6 items-center justify-center rounded-full text-xs ${isToday ? "bg-[var(--op-brand)] text-white" : "text-white/60"}`}>{inMonth ? dayNum : ""}</div>
                  <div className="space-y-1">
                    {evts.map((e) => (
                      <div key={e.title} className={`truncate rounded-md border px-1.5 py-1 text-[10px] ${e.color}`}>
                        <span className="opacity-70">{e.time}</span> · {e.title}
                      </div>
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        <div className="space-y-5">
          <div className="rounded-3xl border border-[var(--op-line-strong)] bg-white/[0.03] p-5 backdrop-blur-xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <div className="text-xs uppercase tracking-widest text-white/40">Today</div>
                <div className="text-lg font-medium">Fri, 16 Oct</div>
              </div>
              <span className="rounded-full border border-[var(--op-line-strong)] bg-white/5 px-2 py-0.5 text-[10px]">4 events</span>
            </div>
            <div className="relative space-y-4">
              <div className="absolute bottom-2 left-[52px] top-2 w-px bg-white/10" />
              {timeline.map((t) => (
                <div key={t.title} className="relative flex items-start gap-3">
                  <div className="w-10 text-right text-[11px] text-white/40">{t.time}</div>
                  <span className={`z-10 mt-1 inline-flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br ${t.tint} text-black/70`}><t.icon className="h-3 w-3" /></span>
                  <div className="min-w-0 flex-1 rounded-xl border border-[var(--op-line-strong)] bg-white/[0.03] p-3">
                    <div className="truncate text-sm">{t.title}</div>
                    <div className="mt-0.5 text-[11px] text-white/40">{t.loc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-[var(--op-line-strong)] bg-white/[0.03] p-5 backdrop-blur-xl">
            <div className="text-xs uppercase tracking-widest text-white/40">AI suggestions</div>
            <div className="mt-3 space-y-2">
              {["Move Oct 18 standup to 10:00 — 3 members in shoot until 09:45", "Block Oct 21 09:00–13:00 for Aarav rehearsal", "Auto-invite florist to Meera venue recce"].map((s) => (
                <button key={s} className="w-full rounded-xl border border-[var(--op-line-strong)] bg-white/[0.02] p-3 text-left text-xs text-white/70 transition hover:border-[var(--op-brand)]/40 hover:bg-[var(--op-brand)]/5">{s}</button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
