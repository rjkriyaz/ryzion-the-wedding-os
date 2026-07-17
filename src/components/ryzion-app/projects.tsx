import { motion } from "motion/react";
import { Layout } from "./shell";
import { PreviewBanner } from "./preview-banner";
import { Briefcase, Calendar, Users, MoreHorizontal, Plus, Filter, LayoutGrid, List, Heart, Camera, Sparkles, Clock } from "lucide-react";
import { useState } from "react";

const projects = [
  { name: "Aarav × Sneha", type: "Wedding", date: "Dec 14, 2026", days: 148, progress: 62, team: 6, budget: "₹18.4L", status: "On track", accent: "from-rose-400 to-orange-300" },
  { name: "Rohan × Priya", type: "Sangeet + Wedding", date: "Jan 08, 2027", days: 173, progress: 34, team: 4, budget: "₹12.1L", status: "Planning", accent: "from-violet-400 to-indigo-300" },
  { name: "Kiran × Meera", type: "Destination", date: "Feb 22, 2027", days: 218, progress: 18, team: 8, budget: "₹42.0L", status: "Kickoff", accent: "from-emerald-400 to-teal-300" },
  { name: "Dev × Ananya", type: "Reception", date: "Nov 02, 2026", days: 106, progress: 84, team: 3, budget: "₹6.8L", status: "Delivery", accent: "from-sky-400 to-cyan-300" },
  { name: "Ishan × Riya", type: "Engagement", date: "Oct 19, 2026", days: 92, progress: 96, team: 2, budget: "₹3.2L", status: "Wrap-up", accent: "from-amber-300 to-rose-300" },
  { name: "Vikram × Tara", type: "Wedding", date: "Mar 30, 2027", days: 254, progress: 8, team: 5, budget: "₹22.5L", status: "Kickoff", accent: "from-fuchsia-400 to-pink-300" },
];

export function ProjectsPage() {
  const [view, setView] = useState<"grid" | "list">("grid");
  return (
    <Layout activePath="/app/projects" breadcrumb={["Studio", "Projects"]}>
      
      <PreviewBanner />
<div className="mb-8 flex items-end justify-between">
        <div>
          <h1 className="text-4xl font-semibold tracking-tight">Projects</h1>
          <p className="mt-2 text-sm text-white/50">6 active weddings · ₹1.05Cr in flight · 28 team members allocated</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-xl border border-[var(--op-line-strong)] bg-white/5 p-1">
            <button onClick={() => setView("grid")} className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs ${view === "grid" ? "bg-white text-black" : "text-white/60"}`}><LayoutGrid className="h-3.5 w-3.5" />Board</button>
            <button onClick={() => setView("list")} className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs ${view === "list" ? "bg-white text-black" : "text-white/60"}`}><List className="h-3.5 w-3.5" />List</button>
          </div>
          <button className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--op-line-strong)] bg-white/5 px-3 py-2 text-xs text-white/70"><Filter className="h-3.5 w-3.5" />Filter</button>
          <button className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-medium text-black"><Plus className="h-3.5 w-3.5" />New project</button>
        </div>
      </div>

      {view === "grid" ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((p, i) => (
            <motion.div key={p.name} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
              className="group relative overflow-hidden rounded-3xl border border-[var(--op-line-strong)] bg-white/[0.03] p-6 backdrop-blur-xl transition hover:border-white/20 hover:bg-white/[0.05]">
              <div className={`absolute -top-24 -right-24 h-56 w-56 rounded-full bg-gradient-to-br ${p.accent} opacity-20 blur-3xl transition group-hover:opacity-40`} />
              <div className="relative">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${p.accent} text-black/70`}><Heart className="h-4 w-4" /></span>
                    <div>
                      <div className="text-sm font-medium">{p.name}</div>
                      <div className="text-[11px] text-white/40">{p.type}</div>
                    </div>
                  </div>
                  <button className="text-white/40 hover:text-white/70"><MoreHorizontal className="h-4 w-4" /></button>
                </div>
                <div className="mt-5 flex items-center gap-4 text-xs text-white/50">
                  <span className="inline-flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />{p.date}</span>
                  <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{p.days}d</span>
                  <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" />{p.team}</span>
                </div>
                <div className="mt-5">
                  <div className="flex items-center justify-between text-[11px] text-white/50">
                    <span>Progress</span><span className="text-white/80">{p.progress}%</span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/5">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${p.progress}%` }} transition={{ delay: 0.1 + i * 0.04, duration: 0.8 }}
                      className={`h-full rounded-full bg-gradient-to-r ${p.accent}`} />
                  </div>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-white/5 pt-4">
                  <span className="text-xs text-white/50">{p.budget} budget</span>
                  <span className="rounded-full border border-[var(--op-line-strong)] bg-white/5 px-2 py-0.5 text-[10px] text-white/70">{p.status}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[var(--op-line-strong)] bg-white/[0.03] backdrop-blur-xl">
          <table className="w-full text-sm">
            <thead className="bg-white/[0.03] text-[11px] uppercase tracking-widest text-white/40">
              <tr>
                <th className="px-5 py-3 text-left font-medium">Project</th>
                <th className="px-5 py-3 text-left font-medium">Type</th>
                <th className="px-5 py-3 text-left font-medium">Event date</th>
                <th className="px-5 py-3 text-left font-medium">Progress</th>
                <th className="px-5 py-3 text-left font-medium">Team</th>
                <th className="px-5 py-3 text-left font-medium">Budget</th>
                <th className="px-5 py-3 text-left font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((p) => (
                <tr key={p.name} className="border-t border-white/5 transition hover:bg-white/[0.03]">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br ${p.accent}`}><Heart className="h-3.5 w-3.5 text-black/70" /></span>
                      <span className="font-medium">{p.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-white/60">{p.type}</td>
                  <td className="px-5 py-3 text-white/60">{p.date}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-24 overflow-hidden rounded-full bg-white/5"><div className={`h-full bg-gradient-to-r ${p.accent}`} style={{ width: `${p.progress}%` }} /></div>
                      <span className="text-xs text-white/60">{p.progress}%</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-white/60">{p.team}</td>
                  <td className="px-5 py-3 text-white/60">{p.budget}</td>
                  <td className="px-5 py-3"><span className="rounded-full border border-[var(--op-line-strong)] bg-white/5 px-2 py-0.5 text-[10px]">{p.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {[
          { icon: Sparkles, title: "AI Milestone Planner", body: "Auto-generate a 6-month timeline from event date, guest count, and vendor list." },
          { icon: Camera, title: "Shoot readiness", body: "12 shoots in next 30 days · 4 need equipment lock · 2 pending payments" },
          { icon: Users, title: "Team load", body: "Ravi 92% · Neha 78% · Arjun 61% · Kavya 40% — reassign to balance week 41." },
        ].map((c) => (
          <div key={c.title} className="rounded-2xl border border-[var(--op-line-strong)] bg-white/[0.03] p-5 backdrop-blur-xl">
            <c.icon className="h-4 w-4 text-[var(--op-brand)]" />
            <div className="mt-3 text-sm font-medium">{c.title}</div>
            <div className="mt-1 text-xs leading-relaxed text-white/50">{c.body}</div>
          </div>
        ))}
      </div>
    </Layout>
  );
}
