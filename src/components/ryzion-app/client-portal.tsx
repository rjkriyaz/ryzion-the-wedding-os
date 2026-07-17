import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Layout } from "./shell";
import { PreviewBanner } from "./preview-banner";
import { Heart, CheckCircle2, Clock, MessageCircle, FileText, Image as ImageIcon, CreditCard, Users, MapPin, Calendar, Download } from "lucide-react";
import { getUpcomingWeddings } from "@/lib/crm.functions";

function useCountdown(date: string | null | undefined) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  if (!date) return null;
  const target = new Date(date + "T00:00:00").getTime();
  const diff = Math.max(0, target - now);
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const secs = Math.floor((diff % 60000) / 1000);
  return { days, hours, mins, secs };
}

const milestones = [
  { title: "Contract signed", date: "Jul 12", done: true },
  { title: "Advance paid · ₹4.6L", date: "Jul 18", done: true },
  { title: "Pre-wedding shoot", date: "Sep 21", done: true },
  { title: "Guest list finalized", date: "Oct 04", done: true },
  { title: "Invitation sent", date: "Oct 12", done: false, active: true },
  { title: "Wedding day", date: "Dec 14", done: false },
  { title: "Album delivery", date: "Feb 08", done: false },
];

const chats = [
  { from: "studio", name: "Ravi (Studio)", msg: "Uploaded 84 pre-wedding hero shots — mark your favorites 💛", time: "9:12 AM" },
  { from: "client", name: "You", msg: "These are stunning! We'll go through tonight.", time: "9:34 AM" },
  { from: "studio", name: "Neha (Studio)", msg: "Reminder: final guest count by Oct 20 for catering lock.", time: "11:02 AM" },
];

export function ClientPortalPage() {
  const upcomingFn = useServerFn(getUpcomingWeddings);
  const { data: upcoming } = useQuery({
    queryKey: ["client-upcoming"],
    queryFn: () => upcomingFn(),
  });
  const featured = upcoming?.[0];
  const coupleName = featured?.couple_name ?? "Aarav × Sneha";
  const [first, second] = coupleName.split(/\s*[×&]\s*/);
  const weddingDate = featured?.wedding_date ?? "2026-12-14";
  const cd = useCountdown(weddingDate);
  const cityLabel = featured?.city ?? "ITC Grand Chola, Chennai";

  return (
    <Layout activePath="/app/client" breadcrumb={["Portal", coupleName]}>
      
      <PreviewBanner />
<div className="mb-8 overflow-hidden rounded-3xl border border-[var(--op-line-strong)] bg-gradient-to-br from-[var(--op-brand)]/15 via-purple-500/10 to-rose-400/10 p-8 backdrop-blur-xl">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] backdrop-blur">
              <Heart className="h-3 w-3 fill-rose-400 text-rose-400" /> Your wedding
            </div>
            <h1 className="text-5xl font-semibold tracking-tight md:text-6xl">
              {first} {second && <><span className="text-white/50">&</span> {second}</>}
            </h1>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-white/60">
              <span className="inline-flex items-center gap-1.5"><Calendar className="h-4 w-4" />{new Date(weddingDate).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</span>
              <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" />{cityLabel}</span>
              <span className="inline-flex items-center gap-1.5"><Users className="h-4 w-4" />412 guests</span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-[11px] uppercase tracking-widest text-white/40">Countdown</div>
            {cd ? (
              <div className="mt-2 flex items-start gap-3 tabular-nums">
                {[
                  { v: cd.days, l: "days" },
                  { v: cd.hours, l: "hrs" },
                  { v: cd.mins, l: "min" },
                  { v: cd.secs, l: "sec" },
                ].map((u) => (
                  <div key={u.l}>
                    <div className="text-4xl md:text-5xl font-semibold leading-none">
                      {String(u.v).padStart(2, "0")}
                    </div>
                    <div className="mt-1 text-[10px] uppercase tracking-widest text-white/40">
                      {u.l}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-1 text-sm text-white/50">No wedding date set</div>
            )}
          </div>
        </div>
      </div>


      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <div className="rounded-3xl border border-[var(--op-line-strong)] bg-white/[0.03] p-6 backdrop-blur-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-sm font-medium text-white/80">Journey</h2>
              <span className="text-xs text-white/40">4 of 7 complete · 57%</span>
            </div>
            <div className="relative">
              <div className="absolute left-3 top-2 bottom-2 w-px bg-white/10" />
              <div className="space-y-3">
                {milestones.map((m, i) => (
                  <motion.div key={m.title} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                    className={`relative flex items-center gap-3 rounded-2xl border p-3 ${m.active ? "border-[var(--op-brand)]/40 bg-[var(--op-brand)]/8" : "border-white/5 bg-white/[0.02]"}`}>
                    <span className={`relative z-10 inline-flex h-6 w-6 items-center justify-center rounded-full ${m.done ? "bg-emerald-400 text-black" : m.active ? "bg-[var(--op-brand)] text-white" : "border border-white/15 bg-[var(--op-bg)] text-white/40"}`}>
                      {m.done ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Clock className="h-3 w-3" />}
                    </span>
                    <div className="flex-1">
                      <div className={`text-sm ${m.done ? "text-white/50 line-through" : ""}`}>{m.title}</div>
                    </div>
                    <span className="text-xs text-white/40">{m.date}</span>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {[
              { icon: ImageIcon, title: "Gallery", body: "84 pre-wedding shots", cta: "View", tint: "from-rose-400 to-orange-300" },
              { icon: FileText, title: "Documents", body: "3 contracts · 2 invoices", cta: "Open", tint: "from-violet-400 to-indigo-300" },
              { icon: CreditCard, title: "Payments", body: "₹4.6L paid · ₹13.8L due", cta: "Pay next", tint: "from-emerald-400 to-teal-300" },
            ].map((c) => (
              <div key={c.title} className="group relative overflow-hidden rounded-2xl border border-[var(--op-line-strong)] bg-white/[0.03] p-5 backdrop-blur-xl transition hover:border-white/20">
                <div className={`absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br ${c.tint} opacity-20 blur-2xl`} />
                <c.icon className="h-4 w-4 text-white/70" />
                <div className="mt-3 text-sm font-medium">{c.title}</div>
                <div className="mt-1 text-xs text-white/50">{c.body}</div>
                <button className="mt-4 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] text-white/80">{c.cta} →</button>
              </div>
            ))}
          </div>

          <div className="rounded-3xl border border-[var(--op-line-strong)] bg-white/[0.03] p-6 backdrop-blur-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-sm font-medium text-white/80">Guest list</h2>
              <div className="flex items-center gap-2 text-xs text-white/50">
                <span>412 invited</span>·<span className="text-emerald-300">284 confirmed</span>·<span className="text-amber-300">86 pending</span>
              </div>
            </div>
            <div className="flex h-2 overflow-hidden rounded-full bg-white/5">
              <div className="bg-emerald-400" style={{ width: "69%" }} />
              <div className="bg-amber-300" style={{ width: "21%" }} />
              <div className="bg-rose-400" style={{ width: "10%" }} />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3 text-center text-xs">
              {[["Bride's side", 186, "94"], ["Groom's side", 168, "108"], ["Common", 58, "82"]].map(([g, n, p]) => (
                <div key={g as string} className="rounded-xl border border-white/5 bg-white/[0.02] p-3">
                  <div className="text-white/50">{g}</div>
                  <div className="mt-1 text-lg font-semibold">{n}</div>
                  <div className="text-[10px] text-emerald-300">{p}% confirmed</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-3xl border border-[var(--op-line-strong)] bg-white/[0.03] p-5 backdrop-blur-xl">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="inline-flex items-center gap-2 text-sm font-medium"><MessageCircle className="h-4 w-4" />Studio chat</h2>
              <span className="rounded-full bg-emerald-400/20 px-2 py-0.5 text-[10px] text-emerald-300">Online</span>
            </div>
            <div className="space-y-3">
              {chats.map((c, i) => (
                <div key={i} className={`flex ${c.from === "client" ? "justify-end" : ""}`}>
                  <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-xs ${c.from === "client" ? "bg-[var(--op-brand)] text-white" : "border border-[var(--op-line-strong)] bg-white/5 text-white/80"}`}>
                    <div className="mb-0.5 text-[10px] opacity-60">{c.name} · {c.time}</div>
                    <div>{c.msg}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-[var(--op-line-strong)] bg-white/[0.02] p-2">
              <input placeholder="Write a message…" className="flex-1 bg-transparent px-2 text-xs outline-none placeholder:text-white/30" />
              <button className="rounded-lg bg-white px-2 py-1 text-[11px] font-medium text-black">Send</button>
            </div>
          </div>

          <div className="rounded-3xl border border-[var(--op-line-strong)] bg-white/[0.03] p-5 backdrop-blur-xl">
            <h2 className="text-sm font-medium">Next payment</h2>
            <div className="mt-3 text-3xl font-semibold">₹4,60,000</div>
            <div className="mt-1 text-xs text-white/50">Due Oct 30 · Milestone 2 of 4</div>
            <button className="mt-4 w-full rounded-xl bg-white py-2 text-xs font-medium text-black">Pay via Razorpay</button>
            <button className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--op-line-strong)] py-2 text-xs text-white/70"><Download className="h-3.5 w-3.5" />Invoice PDF</button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
