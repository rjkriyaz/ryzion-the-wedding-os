import { motion } from "motion/react";
import { Layout } from "./shell";
import { PreviewBanner } from "./preview-banner";
import { Plus, Filter, CheckCircle2, Circle, Clock, Flag, Sparkles, GripVertical } from "lucide-react";

const columns = [
  { name: "Backlog", tint: "bg-white/5", count: 8 },
  { name: "In progress", tint: "bg-[var(--op-brand)]/10", count: 5 },
  { name: "Review", tint: "bg-amber-400/10", count: 3 },
  { name: "Done", tint: "bg-emerald-400/10", count: 12 },
];

const tasks = [
  { col: 0, title: "Design invitation v5", proj: "Aarav × Sneha", prio: "med", assignee: "NK", due: "Oct 20" },
  { col: 0, title: "Confirm florist quote", proj: "Rohan × Priya", prio: "low", assignee: "RV", due: "Oct 22" },
  { col: 0, title: "Book drone operator", proj: "Kiran × Meera", prio: "high", assignee: "AJ", due: "Oct 18" },
  { col: 1, title: "Edit sangeet reel — v2", proj: "Rohan × Priya", prio: "high", assignee: "KV", due: "Today" },
  { col: 1, title: "Client call — venue lock", proj: "Vikram × Tara", prio: "med", assignee: "RV", due: "Today" },
  { col: 1, title: "Retouch 84 hero shots", proj: "Aarav × Sneha", prio: "high", assignee: "NK", due: "Oct 17" },
  { col: 2, title: "Album layout — page 12-24", proj: "Dev × Ananya", prio: "med", assignee: "AJ", due: "Oct 16" },
  { col: 2, title: "Draft contract addendum", proj: "Ishan × Riya", prio: "low", assignee: "RV", due: "Oct 19" },
  { col: 3, title: "Pre-wedding shoot", proj: "Rohan × Priya", prio: "high", assignee: "KV", due: "Sep 21" },
  { col: 3, title: "Venue recce", proj: "Kiran × Meera", prio: "med", assignee: "AJ", due: "Oct 12" },
];

const prio = {
  high: "bg-rose-400/15 text-rose-200 border-rose-400/30",
  med: "bg-amber-300/15 text-amber-200 border-amber-300/30",
  low: "bg-white/5 text-white/60 border-[var(--op-line-strong)]",
} as const;

export function TasksPage() {
  return (
    <Layout activePath="/app/tasks" breadcrumb={["Studio", "Tasks"]}>
      
      <PreviewBanner />
<div className="mb-8 flex items-end justify-between">
        <div>
          <h1 className="text-4xl font-semibold tracking-tight">Tasks</h1>
          <p className="mt-2 text-sm text-white/50">28 tasks across 6 projects · 14 due this week · 3 overdue</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--op-line-strong)] bg-white/5 px-3 py-2 text-xs"><Filter className="h-3.5 w-3.5" />Filter</button>
          <button className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--op-brand)]/40 bg-[var(--op-brand)]/10 px-3 py-2 text-xs text-[#a8bcff]"><Sparkles className="h-3.5 w-3.5" />AI plan my day</button>
          <button className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-medium text-black"><Plus className="h-3.5 w-3.5" />Task</button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-4">
        {columns.map((c, ci) => (
          <div key={c.name} className={`rounded-2xl border border-[var(--op-line-strong)] ${c.tint} p-4 backdrop-blur-xl`}>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="inline-flex items-center gap-2 text-sm font-medium">
                {c.name} <span className="rounded-full bg-white/10 px-1.5 text-[10px] text-white/70">{c.count}</span>
              </h2>
              <button className="text-white/40 hover:text-white"><Plus className="h-3.5 w-3.5" /></button>
            </div>
            <div className="space-y-2">
              {tasks.filter((t) => t.col === ci).map((t, i) => (
                <motion.div key={t.title} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i }}
                  className="group cursor-grab rounded-xl border border-[var(--op-line-strong)] bg-black/20 p-3 backdrop-blur transition hover:border-white/20">
                  <div className="flex items-start gap-2">
                    <GripVertical className="mt-0.5 h-3.5 w-3.5 text-white/30 opacity-0 transition group-hover:opacity-100" />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium leading-snug">{t.title}</div>
                      <div className="mt-1 text-[10px] text-white/40">{t.proj}</div>
                      <div className="mt-3 flex items-center justify-between">
                        <span className={`inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[10px] ${prio[t.prio as keyof typeof prio]}`}><Flag className="h-2.5 w-2.5" />{t.prio}</span>
                        <div className="flex items-center gap-1.5 text-[10px] text-white/50">
                          <Clock className="h-3 w-3" />{t.due}
                          <span className="ml-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-[var(--op-brand)] to-purple-500 text-[9px] font-semibold text-white">{t.assignee}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Layout>
  );
}
