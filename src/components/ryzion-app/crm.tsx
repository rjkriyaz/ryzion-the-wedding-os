import { useState } from "react";
import { motion } from "motion/react";
import {
  Plus,
  Filter,
  LayoutGrid,
  List,
  Search,
  MoreHorizontal,
  Phone,
  Mail,
  MessageCircle,
  Calendar as CalIcon,
  MapPin,
  IndianRupee,
  Sparkles,
  X,
  ChevronRight,
  Star,
  TrendingUp,
} from "lucide-react";
import { Layout } from "@/components/ryzion-app/shell";

type Deal = {
  id: string;
  name: string;
  partner?: string;
  stage: "new" | "qualified" | "proposal" | "won" | "lost";
  value: number;
  eventDate: string;
  city: string;
  source: string;
  score: number;
  owner: string;
  updated: string;
  tags: string[];
};

const deals: Deal[] = [
  { id: "L-1042", name: "Priya × Arjun", stage: "new", value: 320000, eventDate: "Nov 22", city: "Bangalore", source: "Instagram", score: 78, owner: "RK", updated: "12m", tags: ["Wedding", "3-day"] },
  { id: "L-1041", name: "Meera Reception", stage: "new", value: 145000, eventDate: "Aug 10", city: "Chennai", source: "Referral", score: 62, owner: "AV", updated: "1h", tags: ["Reception"] },
  { id: "L-1040", name: "Rohan Sangeet", stage: "new", value: 95000, eventDate: "Feb 14", city: "Mumbai", source: "Website", score: 55, owner: "RK", updated: "2h", tags: ["Sangeet"] },
  { id: "L-1039", name: "Kavya × Rahul", stage: "qualified", value: 480000, eventDate: "Dec 3", city: "Goa", source: "Referral", score: 88, owner: "RK", updated: "30m", tags: ["Destination", "4-day"] },
  { id: "L-1038", name: "Ananya Haldi", stage: "qualified", value: 165000, eventDate: "Oct 5", city: "Delhi", source: "Instagram", score: 71, owner: "PS", updated: "3h", tags: ["Haldi"] },
  { id: "L-1037", name: "Nisha × Vikram", stage: "proposal", value: 620000, eventDate: "Jan 18", city: "Udaipur", source: "Referral", score: 92, owner: "RK", updated: "5h", tags: ["Destination", "5-day"] },
  { id: "L-1036", name: "Divya Engagement", stage: "proposal", value: 210000, eventDate: "Sep 20", city: "Hyderabad", source: "Website", score: 74, owner: "AV", updated: "1d", tags: ["Engagement"] },
  { id: "L-1035", name: "Aditya × Sara", stage: "proposal", value: 380000, eventDate: "Mar 8", city: "Pune", source: "Instagram", score: 81, owner: "PS", updated: "2d", tags: ["Wedding"] },
  { id: "L-1034", name: "Neha Reception", stage: "won", value: 240000, eventDate: "Jul 19", city: "Bangalore", source: "Referral", score: 95, owner: "RK", updated: "6h", tags: ["Reception"] },
  { id: "L-1033", name: "Kavya Sangeet", stage: "won", value: 175000, eventDate: "Jul 18", city: "Goa", source: "Referral", score: 90, owner: "AV", updated: "1d", tags: ["Sangeet"] },
];

const stages = [
  { key: "new", label: "New", tone: "from-white/8" },
  { key: "qualified", label: "Qualified", tone: "from-[var(--op-brand)]/25" },
  { key: "proposal", label: "Proposal", tone: "from-[#a855f7]/25" },
  { key: "won", label: "Won", tone: "from-emerald-500/25" },
] as const;

export function CRMContent() {
  const [view, setView] = useState<"kanban" | "list">("kanban");
  const [selected, setSelected] = useState<Deal | null>(null);
  const totalValue = deals.reduce((s, d) => s + d.value, 0);
  const wonValue = deals.filter((d) => d.stage === "won").reduce((s, d) => s + d.value, 0);

  return (
    <div className="mx-auto max-w-[1400px] pt-8">
      {/* Header */}
      <div className="flex items-end justify-between gap-6 flex-wrap">
        <div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-white/40">CRM</p>
          <h1 className="mt-2 text-[32px] leading-[1.05] tracking-tight font-semibold">
            Pipeline
          </h1>
          <p className="mt-1.5 text-[13.5px] text-white/50">
            <span className="text-white">{deals.length} leads</span> ·{" "}
            <span className="text-white">₹{(totalValue / 100000).toFixed(1)}L</span> in
            pipeline · <span className="text-emerald-400">₹{(wonValue / 100000).toFixed(1)}L</span> won
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-lg border border-[var(--op-line-strong)] bg-white/[0.03] p-0.5">
            <button
              onClick={() => setView("kanban")}
              className={`h-7 px-2.5 flex items-center gap-1 text-[11.5px] rounded ${
                view === "kanban" ? "bg-white/10 text-white" : "text-white/50 hover:text-white"
              }`}
            >
              <LayoutGrid className="h-3 w-3" /> Board
            </button>
            <button
              onClick={() => setView("list")}
              className={`h-7 px-2.5 flex items-center gap-1 text-[11.5px] rounded ${
                view === "list" ? "bg-white/10 text-white" : "text-white/50 hover:text-white"
              }`}
            >
              <List className="h-3 w-3" /> List
            </button>
          </div>
          <button className="h-8 px-3 flex items-center gap-1.5 rounded-lg border border-[var(--op-line-strong)] bg-white/[0.03] text-[12.5px] text-white/80 hover:bg-white/[0.06]">
            <Filter className="h-3.5 w-3.5" /> Filters
          </button>
          <button className="h-8 flex items-center gap-1.5 rounded-lg bg-white text-black text-[12.5px] font-medium px-3 hover:bg-white/90">
            <Plus className="h-3.5 w-3.5" /> New lead
          </button>
        </div>
      </div>

      {/* Saved views tabs */}
      <div className="mt-6 flex items-center gap-1 border-b border-[var(--op-line)]">
        {["All leads", "My leads", "Hot (score ≥ 80)", "This month", "+ New view"].map(
          (t, i) => (
            <button
              key={t}
              className={`px-3 py-2.5 text-[12.5px] border-b-2 -mb-px transition ${
                i === 0
                  ? "border-white text-white"
                  : "border-transparent text-white/50 hover:text-white/90"
              }`}
            >
              {t}
            </button>
          )
        )}
        <div className="ml-auto flex items-center gap-2 pb-2">
          <div className="relative">
            <Search className="h-3 w-3 absolute left-2.5 top-1/2 -translate-y-1/2 text-white/40" />
            <input
              placeholder="Search leads…"
              className="h-7 pl-7 pr-2 rounded-md bg-white/[0.04] border border-[var(--op-line-strong)] text-[12px] placeholder:text-white/30 outline-none focus:border-white/20 w-52"
            />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mt-5">
        {view === "kanban" ? (
          <Kanban onSelect={setSelected} />
        ) : (
          <DealList onSelect={setSelected} />
        )}
      </div>

      {/* Drawer */}
      {selected && <DealDrawer deal={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}

/* ---------- Kanban ---------- */
function Kanban({ onSelect }: { onSelect: (d: Deal) => void }) {
  return (
    <div className="grid grid-cols-4 gap-4">
      {stages.map((s) => {
        const items = deals.filter((d) => d.stage === s.key);
        const total = items.reduce((sum, d) => sum + d.value, 0);
        return (
          <div key={s.key} className="min-w-0">
            <div
              className={`rounded-t-xl border border-[var(--op-line-strong)] border-b-0 bg-gradient-to-b ${s.tone} to-transparent px-3.5 py-2.5 flex items-center justify-between`}
            >
              <div className="flex items-center gap-2">
                <span className="text-[12.5px] font-medium text-white/90">{s.label}</span>
                <span className="text-[10.5px] text-white/40 rounded-full bg-white/[0.06] px-1.5 py-0.5">
                  {items.length}
                </span>
              </div>
              <span className="text-[11px] text-white/50 tabular-nums">
                ₹{(total / 100000).toFixed(1)}L
              </span>
            </div>
            <div className="rounded-b-xl border border-[var(--op-line-strong)] bg-white/[0.015] backdrop-blur-xl p-2 space-y-2 min-h-[300px]">
              {items.map((d, i) => (
                <motion.button
                  key={d.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.04 }}
                  onClick={() => onSelect(d)}
                  className="group w-full text-left rounded-xl border border-[var(--op-line)] bg-white/[0.03] hover:bg-white/[0.06] hover:border-white/15 transition p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[13px] font-medium text-white/95 truncate">
                        {d.name}
                      </div>
                      <div className="mt-0.5 text-[10.5px] text-white/40 flex items-center gap-1">
                        <MapPin className="h-2.5 w-2.5" /> {d.city} · {d.source}
                      </div>
                    </div>
                    <ScorePill score={d.score} />
                  </div>
                  <div className="mt-2.5 flex items-center justify-between">
                    <div className="text-[13.5px] font-semibold tabular-nums flex items-center">
                      <IndianRupee className="h-3 w-3 text-white/50" />
                      {(d.value / 1000).toFixed(0)}K
                    </div>
                    <div className="text-[10.5px] text-white/40 flex items-center gap-1">
                      <CalIcon className="h-2.5 w-2.5" /> {d.eventDate}
                    </div>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between">
                    <div className="flex gap-1">
                      {d.tags.map((t) => (
                        <span
                          key={t}
                          className="rounded bg-white/[0.05] text-[9.5px] text-white/60 px-1.5 py-0.5"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                    <div className="h-5 w-5 rounded-full bg-gradient-to-br from-[var(--op-brand)] to-[#a855f7] text-[9px] font-semibold grid place-items-center">
                      {d.owner}
                    </div>
                  </div>
                </motion.button>
              ))}
              <button className="w-full flex items-center justify-center gap-1 rounded-xl border border-dashed border-[var(--op-line-strong)] py-2 text-[11.5px] text-white/40 hover:text-white/70 hover:border-white/20 transition">
                <Plus className="h-3 w-3" /> Add lead
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- List view ---------- */
function DealList({ onSelect }: { onSelect: (d: Deal) => void }) {
  return (
    <div className="overflow-hidden rounded-xl border border-white/[0.07] bg-white/[0.015] backdrop-blur-xl">
      <table className="w-full text-[12.5px]">
        <thead className="bg-white/[0.02]">
          <tr className="text-left text-[10.5px] uppercase tracking-wider text-white/40">
            <th className="px-4 py-2.5 font-medium">Lead</th>
            <th className="px-4 py-2.5 font-medium">Stage</th>
            <th className="px-4 py-2.5 font-medium">Value</th>
            <th className="px-4 py-2.5 font-medium">Event</th>
            <th className="px-4 py-2.5 font-medium">Score</th>
            <th className="px-4 py-2.5 font-medium">Owner</th>
            <th className="px-4 py-2.5 font-medium">Updated</th>
            <th className="px-2 py-2.5" />
          </tr>
        </thead>
        <tbody className="divide-y divide-white/[0.05]">
          {deals.map((d) => (
            <tr
              key={d.id}
              onClick={() => onSelect(d)}
              className="cursor-pointer hover:bg-white/[0.03] transition group"
            >
              <td className="px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-[var(--op-brand)]/40 to-[#a855f7]/40 ring-1 ring-white/10" />
                  <div>
                    <div className="text-white/95">{d.name}</div>
                    <div className="text-[10.5px] text-white/40">
                      {d.city} · {d.source}
                    </div>
                  </div>
                </div>
              </td>
              <td className="px-4 py-3">
                <StagePill stage={d.stage} />
              </td>
              <td className="px-4 py-3 tabular-nums text-white/90">
                ₹{(d.value / 1000).toFixed(0)}K
              </td>
              <td className="px-4 py-3 text-white/70">{d.eventDate}</td>
              <td className="px-4 py-3">
                <ScorePill score={d.score} />
              </td>
              <td className="px-4 py-3">
                <div className="h-6 w-6 rounded-full bg-gradient-to-br from-[var(--op-brand)] to-[#a855f7] text-[9.5px] font-semibold grid place-items-center">
                  {d.owner}
                </div>
              </td>
              <td className="px-4 py-3 text-white/50">{d.updated} ago</td>
              <td className="px-2 py-3 text-right">
                <ChevronRight className="h-3.5 w-3.5 text-white/30 group-hover:text-white/70 inline" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------- Drawer ---------- */
function DealDrawer({ deal, onClose }: { deal: Deal; onClose: () => void }) {
  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
      />
      <motion.aside
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        className="fixed top-0 right-0 z-50 h-screen w-full sm:w-[520px] bg-[#0d0d0f] border-l border-[var(--op-line-strong)] overflow-y-auto"
      >
        {/* Cover */}
        <div className="relative h-32 bg-gradient-to-br from-[var(--op-brand)]/40 via-[#a855f7]/30 to-transparent">
          <button
            onClick={onClose}
            className="absolute top-3 right-3 h-8 w-8 grid place-items-center rounded-lg bg-black/30 hover:bg-black/50 backdrop-blur-md text-white/80"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-6 -mt-8 relative">
          <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-[var(--op-brand)] to-[#a855f7] ring-4 ring-[#0d0d0f] grid place-items-center text-[22px] font-semibold">
            {deal.name.slice(0, 1)}
          </div>
          <div className="mt-3 flex items-start justify-between gap-4">
            <div>
              <h2 className="text-[22px] font-semibold tracking-tight">{deal.name}</h2>
              <p className="text-[12.5px] text-white/50">
                {deal.id} · {deal.city}
              </p>
            </div>
            <StagePill stage={deal.stage} />
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2">
            <QuickAction icon={<Phone className="h-3.5 w-3.5" />} label="Call" />
            <QuickAction icon={<Mail className="h-3.5 w-3.5" />} label="Email" />
            <QuickAction icon={<MessageCircle className="h-3.5 w-3.5" />} label="WhatsApp" />
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <Stat label="Value" value={`₹${(deal.value / 1000).toFixed(0)}K`} />
            <Stat label="Event date" value={deal.eventDate} />
            <Stat label="Source" value={deal.source} />
            <Stat
              label="AI score"
              value={
                <span className="flex items-center gap-1.5">
                  {deal.score}
                  <span className="text-[10px] text-emerald-400 flex items-center">
                    <TrendingUp className="h-2.5 w-2.5" />
                  </span>
                </span>
              }
            />
          </div>

          {/* AI insight */}
          <div className="mt-6 rounded-xl border border-[var(--op-line-strong)] bg-gradient-to-br from-[var(--op-brand)]/12 via-transparent to-[#a855f7]/8 p-4">
            <div className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-[#a3b8ff]" />
              <span className="text-[11.5px] font-medium">AI insight</span>
            </div>
            <p className="mt-2 text-[13px] text-white/80 leading-relaxed">
              High-intent lead. Reply within{" "}
              <span className="text-white">2 hours</span> — referral leads from{" "}
              <span className="text-white">{deal.source}</span> convert{" "}
              <span className="text-emerald-400">3.4×</span> faster with fast response.
              Suggested next: send{" "}
              <span className="text-white">3-day wedding package</span>.
            </p>
            <button className="mt-3 w-full rounded-lg bg-white text-black text-[12px] font-medium py-2 hover:bg-white/90">
              Draft proposal
            </button>
          </div>

          {/* Timeline */}
          <div className="mt-6">
            <div className="text-[10.5px] uppercase tracking-widest text-white/40 mb-3">
              Timeline
            </div>
            <ul className="space-y-3 pb-8">
              {[
                { t: "Just now", e: "Lead created", by: "Instagram DM" },
                { t: "12m", e: "Assigned to " + deal.owner, by: "Auto-round-robin" },
                { t: "2h", e: "Opened proposal preview", by: "Client" },
                { t: "1d", e: "Site visit scheduled", by: "Priya S." },
              ].map((it, i) => (
                <li key={i} className="flex gap-3">
                  <div className="mt-1 h-1.5 w-1.5 rounded-full bg-[var(--op-brand)] shrink-0" />
                  <div className="flex-1">
                    <div className="text-[12.5px] text-white/90">{it.e}</div>
                    <div className="text-[10.5px] text-white/40">
                      {it.t} · {it.by}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </motion.aside>
    </>
  );
}

/* ---------- Bits ---------- */
function ScorePill({ score }: { score: number }) {
  const tone =
    score >= 85
      ? "bg-emerald-500/15 text-emerald-300 ring-emerald-500/25"
      : score >= 70
      ? "bg-amber-500/15 text-amber-300 ring-amber-500/25"
      : "bg-white/10 text-white/70 ring-white/15";
  return (
    <span className={`inline-flex items-center gap-1 rounded-full ring-1 px-1.5 py-0.5 text-[10px] tabular-nums ${tone}`}>
      <Star className="h-2 w-2 fill-current" />
      {score}
    </span>
  );
}

function StagePill({ stage }: { stage: Deal["stage"] }) {
  const map = {
    new: ["bg-white/10 text-white/80 ring-white/15", "New"],
    qualified: ["bg-[var(--op-brand)]/15 text-[#a3b8ff] ring-[var(--op-brand)]/25", "Qualified"],
    proposal: ["bg-purple-500/15 text-purple-300 ring-purple-500/25", "Proposal"],
    won: ["bg-emerald-500/15 text-emerald-300 ring-emerald-500/25", "Won"],
    lost: ["bg-red-500/10 text-red-300 ring-red-500/20", "Lost"],
  } as const;
  const [cls, label] = map[stage];
  return (
    <span className={`inline-flex items-center rounded-full ring-1 px-2 py-0.5 text-[10.5px] ${cls}`}>
      {label}
    </span>
  );
}

function QuickAction({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <button className="flex items-center justify-center gap-1.5 rounded-lg border border-[var(--op-line-strong)] bg-white/[0.03] text-[12px] py-2 hover:bg-white/[0.06]">
      {icon}
      {label}
    </button>
  );
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
      <div className="text-[10.5px] uppercase tracking-widest text-white/40">{label}</div>
      <div className="mt-1 text-[15px] font-semibold text-white/95">{value}</div>
    </div>
  );
}

export function CRMPage() {
  return (
    <Layout activePath="/app/crm" breadcrumb={["Studio", "CRM", "Pipeline"]}>
      <CRMContent />
    </Layout>
  );
}
