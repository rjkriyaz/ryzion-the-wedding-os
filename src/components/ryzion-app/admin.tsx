import { useEffect, useMemo, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { Layout } from "./shell";
import { supabase } from "@/integrations/supabase/client";
import {
  Shield, Users, Building2, TrendingUp, Search, Activity, LayoutGrid,
  CreditCard, Ticket, Palette, Globe, HardDrive, LifeBuoy, Plus, Trash2,
  Pencil, Check, X, RefreshCw, Download, AlertTriangle, CheckCircle2,
  Lock, LogOut, ShieldAlert
} from "lucide-react";
import { toast } from "sonner";
import {
  adminCreateUser,
  adminUpdateUser,
  adminResetPassword,
  adminForceLogout,
  adminSoftDeleteUser,
  adminRestoreUser,
  adminGenerateDemoUsers
} from "@/lib/admin.functions";

/* ────────────────────────────────────────────────────────────── types */
type Studio = { id: string; name: string; owner_email: string | null; plan: string; status: string; mrr: number; storage_gb: number; users_count: number; health: number; created_at: string };
type Subscription = { id: string; studio_id: string | null; plan: string; status: string; amount: number; renews_at: string | null };
type Coupon = { id: string; code: string; percent_off: number; active: boolean; expires_at: string | null; redemptions: number };
type Template = { id: string; name: string; category: string; published: boolean; uses: number; preview_url: string | null };
type Domain = { id: string; studio_id: string | null; domain: string; verified: boolean; ssl: boolean };
type Ticket = { id: string; studio_id: string | null; requester_email: string | null; subject: string; priority: string; status: string; created_at: string };
type ProfileRow = { id: string; email: string; full_name: string | null; studio: string | null; created_at: string };

/* ────────────────────────────────────────────────────────────── ui atoms */
const inr = (n: number) => "₹" + (n >= 100000 ? (n / 100000).toFixed(2) + "L" : n.toLocaleString("en-IN"));

function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-3xl border border-[var(--op-line-strong)] bg-white/[0.03] backdrop-blur-xl ${className}`}>{children}</div>;
}
function Btn({ children, onClick, variant = "ghost", className = "" }: { children: ReactNode; onClick?: () => void; variant?: "ghost" | "primary" | "danger"; className?: string }) {
  const v = variant === "primary" ? "border-[var(--op-brand)]/50 bg-[var(--op-brand)]/20 text-white hover:bg-[var(--op-brand)]/30"
    : variant === "danger" ? "border-rose-400/40 bg-rose-400/10 text-rose-200 hover:bg-rose-400/20"
    : "border-[var(--op-line-strong)] bg-white/5 text-white/70 hover:border-white/20 hover:text-white";
  return <button onClick={onClick} className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition ${v} ${className}`}>{children}</button>;
}
function Pill({ tone, children }: { tone: "green" | "amber" | "rose" | "blue" | "gray"; children: ReactNode }) {
  const t = { green: "border-emerald-400/30 bg-emerald-400/10 text-emerald-200", amber: "border-amber-400/30 bg-amber-400/10 text-amber-200", rose: "border-rose-400/30 bg-rose-400/10 text-rose-200", blue: "border-[var(--op-brand)]/30 bg-[var(--op-brand)]/10 text-[#a8bcff]", gray: "border-[var(--op-line-strong)] bg-white/5 text-white/60" }[tone];
  return <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] ${t}`}>{children}</span>;
}
function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`w-full rounded-lg border border-[var(--op-line-strong)] bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-[var(--op-brand)]/50 focus:outline-none ${props.className || ""}`} />;
}

/* ────────────────────────────────────────────────────────────── page */
const TABS = [
  { id: "overview", label: "Overview", icon: LayoutGrid },
  { id: "studios", label: "Studios", icon: Building2 },
  { id: "users", label: "Users", icon: Users },
  { id: "subs", label: "Subscriptions", icon: CreditCard },
  { id: "templates", label: "Templates", icon: Palette },
  { id: "domains", label: "Domains", icon: Globe },
  { id: "storage", label: "Storage", icon: HardDrive },
  { id: "coupons", label: "Coupons", icon: Ticket },
  { id: "support", label: "Support", icon: LifeBuoy },
] as const;
type TabId = typeof TABS[number]["id"];

export function AdminPage() {
  const [tab, setTab] = useState<TabId>("overview");
  const [query, setQuery] = useState("");
  return (
    <Layout activePath="/app/admin" breadcrumb={["Platform", "Admin"]}>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/30 bg-rose-400/10 px-3 py-1 text-[11px] text-rose-200">
          <Shield className="h-3 w-3" />Privileged mode · SUPER_ADMIN
        </span>
        <span className="text-xs text-white/40">All actions logged · RLS enforced</span>
      </div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-semibold tracking-tight">Platform admin</h1>
          <p className="mt-2 text-sm text-white/50">Health, growth and revenue across all tenants.</p>
        </div>
        <label className="flex min-w-[280px] items-center gap-2 rounded-xl border border-[var(--op-line-strong)] bg-white/5 px-3 py-2 text-xs text-white/60">
          <Search className="h-3.5 w-3.5" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search studio, user, ticket…" className="w-full bg-transparent text-white placeholder:text-white/40 focus:outline-none" />
        </label>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex flex-wrap gap-1 rounded-2xl border border-[var(--op-line-strong)] bg-white/[0.02] p-1">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs transition ${tab === t.id ? "bg-white/10 text-white" : "text-white/50 hover:text-white"}`}>
            <t.icon className="h-3.5 w-3.5" />{t.label}
          </button>
        ))}
      </div>

      {tab === "overview" && <Overview />}
      {tab === "studios" && <StudiosTab query={query} />}
      {tab === "users" && <UsersTab query={query} />}
      {tab === "subs" && <SubsTab />}
      {tab === "templates" && <TemplatesTab query={query} />}
      {tab === "domains" && <DomainsTab query={query} />}
      {tab === "storage" && <StorageTab />}
      {tab === "coupons" && <CouponsTab query={query} />}
      {tab === "support" && <SupportTab query={query} />}
    </Layout>
  );
}

/* ────────────────────────────────────────────────────────────── OVERVIEW */
function Overview() {
  const [s, setS] = useState<Studio[]>([]);
  const [t, setT] = useState<Ticket[]>([]);
  const [u, setU] = useState<number>(0);
  useEffect(() => {
    (async () => {
      const [{ data: st }, { data: tk }, { count }] = await Promise.all([
        supabase.from("studios").select("*").order("mrr", { ascending: false }),
        supabase.from("support_tickets").select("*").order("created_at", { ascending: false }).limit(6),
        supabase.from("profiles").select("*", { count: "exact", head: true }),
      ]);
      setS(st || []); setT(tk || []); setU(count || 0);
    })();
  }, []);
  const mrr = s.reduce((a, x) => a + Number(x.mrr || 0), 0);
  const active = s.filter((x) => x.status === "Active").length;
  const storage = s.reduce((a, x) => a + Number(x.storage_gb || 0), 0);
  const kpis = [
    { icon: Building2, label: "Studios", value: s.length.toString(), sub: `${active} active`, tint: "text-[var(--op-brand)]" },
    { icon: Users, label: "Users", value: u.toString(), sub: "across all tenants", tint: "text-emerald-300" },
    { icon: TrendingUp, label: "MRR", value: inr(mrr), sub: `ARR ${inr(mrr * 12)}`, tint: "text-amber-300" },
    { icon: HardDrive, label: "Storage", value: storage.toFixed(1) + " GB", sub: "R2 + Cloudinary", tint: "text-rose-300" },
  ];
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {kpis.map((k, i) => (
          <motion.div key={k.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card className="p-5">
              <div className={`inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 ${k.tint}`}><k.icon className="h-4 w-4" /></div>
              <div className="mt-3 text-[11px] uppercase tracking-widest text-white/40">{k.label}</div>
              <div className="mt-1 text-2xl font-semibold">{k.value}</div>
              <div className="mt-1 text-[11px] text-white/50">{k.sub}</div>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <div className="flex items-center justify-between border-b border-white/5 px-5 py-4">
            <h2 className="text-sm font-medium">Top studios by revenue</h2>
          </div>
          <div className="divide-y divide-white/5">
            {s.slice(0, 6).map((row) => (
              <div key={row.id} className="flex items-center justify-between gap-3 px-5 py-3">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[var(--op-brand)] to-purple-500 text-[11px] font-semibold text-white">{row.name.slice(0, 1)}</span>
                  <div>
                    <div className="text-sm font-medium">{row.name}</div>
                    <div className="text-[11px] text-white/40">{row.plan} · {row.users_count} users</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm">{inr(Number(row.mrr))}</div>
                  <div className="text-[11px] text-white/40">{row.storage_gb} GB</div>
                </div>
              </div>
            ))}
            {s.length === 0 && <div className="p-6 text-center text-xs text-white/40">Loading studios…</div>}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="mb-4 inline-flex items-center gap-2 text-sm font-medium"><Activity className="h-4 w-4" />Recent support</h2>
          <div className="space-y-3">
            {t.map((a) => (
              <div key={a.id} className="flex items-start gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-3">
                <span className={`mt-1 h-2 w-2 flex-shrink-0 rounded-full ${a.priority === "urgent" ? "bg-rose-400" : a.priority === "high" ? "bg-amber-300" : "bg-emerald-400"}`} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs text-white/80">{a.subject}</div>
                  <div className="mt-0.5 text-[10px] text-white/40">{a.requester_email} · {a.status}</div>
                </div>
              </div>
            ))}
            {t.length === 0 && <div className="text-xs text-white/40">No tickets yet.</div>}
          </div>
        </Card>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────── STUDIOS */
function StudiosTab({ query }: { query: string }) {
  const [rows, setRows] = useState<Studio[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);
  const load = async () => {
    setLoading(true);
    const { data } = await supabase.from("studios").select("*").order("created_at", { ascending: false });
    setRows(data || []); setLoading(false);
  };
  useEffect(() => { load(); }, []);
  const filtered = useMemo(() => rows.filter((r) => !query || r.name.toLowerCase().includes(query.toLowerCase()) || r.owner_email?.toLowerCase().includes(query.toLowerCase())), [rows, query]);
  const del = async (id: string) => { if (!confirm("Delete this studio?")) return; await supabase.from("studios").delete().eq("id", id); load(); };
  const cycleStatus = async (r: Studio) => {
    const next = r.status === "Active" ? "Trial" : r.status === "Trial" ? "Overdue" : "Active";
    await supabase.from("studios").update({ status: next }).eq("id", r.id); load();
  };
  const exportCsv = () => {
    const csv = ["name,plan,status,mrr,storage_gb,users,health", ...filtered.map((r) => `${r.name},${r.plan},${r.status},${r.mrr},${r.storage_gb},${r.users_count},${r.health}`)].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a"); a.href = url; a.download = "studios.csv"; a.click(); URL.revokeObjectURL(url);
  };
  return (
    <Card>
      <div className="flex items-center justify-between gap-3 border-b border-white/5 px-5 py-4">
        <h2 className="text-sm font-medium">Studios <span className="ml-2 text-xs text-white/40">{filtered.length}</span></h2>
        <div className="flex gap-2">
          <Btn onClick={load}><RefreshCw className="h-3 w-3" />Refresh</Btn>
          <Btn onClick={exportCsv}><Download className="h-3 w-3" />CSV</Btn>
          <Btn variant="primary" onClick={() => setShowNew(true)}><Plus className="h-3 w-3" />New studio</Btn>
        </div>
      </div>
      {showNew && <NewStudioRow onDone={() => { setShowNew(false); load(); }} onCancel={() => setShowNew(false)} />}
      <table className="w-full text-sm">
        <thead className="bg-white/[0.02] text-[11px] uppercase tracking-widest text-white/40">
          <tr>
            <th className="px-5 py-3 text-left font-medium">Studio</th>
            <th className="px-5 py-3 text-left font-medium">Plan</th>
            <th className="px-5 py-3 text-left font-medium">Users</th>
            <th className="px-5 py-3 text-left font-medium">MRR</th>
            <th className="px-5 py-3 text-left font-medium">Health</th>
            <th className="px-5 py-3 text-left font-medium">Status</th>
            <th className="px-5 py-3 text-right font-medium"></th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((s, i) => (
            <motion.tr key={s.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }} className="border-t border-white/5 hover:bg-white/[0.03]">
              <td className="px-5 py-3">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[var(--op-brand)] to-purple-500 text-[11px] font-semibold text-white">{s.name.slice(0, 1)}</span>
                  <div>
                    <div className="font-medium">{s.name}</div>
                    <div className="text-[10px] text-white/40">{s.owner_email}</div>
                  </div>
                </div>
              </td>
              <td className="px-5 py-3 text-white/60">{s.plan}</td>
              <td className="px-5 py-3 text-white/60">{s.users_count}</td>
              <td className="px-5 py-3 text-white/80">{inr(Number(s.mrr))}</td>
              <td className="px-5 py-3">
                <div className="flex items-center gap-2">
                  <div className="h-1.5 w-16 overflow-hidden rounded-full bg-white/5">
                    <div className={`h-full ${s.health > 85 ? "bg-emerald-400" : s.health > 70 ? "bg-amber-300" : "bg-rose-400"}`} style={{ width: `${s.health}%` }} />
                  </div>
                  <span className="text-xs text-white/60">{s.health}</span>
                </div>
              </td>
              <td className="px-5 py-3">
                <button onClick={() => cycleStatus(s)}>
                  <Pill tone={s.status === "Active" ? "green" : s.status === "Trial" ? "blue" : "rose"}>{s.status}</Pill>
                </button>
              </td>
              <td className="px-5 py-3 text-right">
                <Btn variant="danger" onClick={() => del(s.id)}><Trash2 className="h-3 w-3" /></Btn>
              </td>
            </motion.tr>
          ))}
          {!loading && filtered.length === 0 && <tr><td colSpan={7} className="p-8 text-center text-xs text-white/40">No studios match.</td></tr>}
        </tbody>
      </table>
    </Card>
  );
}
function NewStudioRow({ onDone, onCancel }: { onDone: () => void; onCancel: () => void }) {
  const [f, setF] = useState({ name: "", owner_email: "", plan: "Creator" });
  const save = async () => {
    if (!f.name) return;
    await supabase.from("studios").insert({ name: f.name, owner_email: f.owner_email || null, plan: f.plan, mrr: f.plan === "Enterprise" ? 120000 : f.plan === "Pro" ? 28000 : 8400 });
    onDone();
  };
  return (
    <div className="grid gap-2 border-b border-white/5 bg-white/[0.02] p-4 md:grid-cols-[2fr_2fr_1fr_auto]">
      <Input placeholder="Studio name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
      <Input placeholder="owner@email.com" value={f.owner_email} onChange={(e) => setF({ ...f, owner_email: e.target.value })} />
      <select value={f.plan} onChange={(e) => setF({ ...f, plan: e.target.value })} className="rounded-lg border border-[var(--op-line-strong)] bg-white/5 px-3 py-2 text-sm text-white">
        <option>Free</option><option>Creator</option><option>Pro</option><option>Enterprise</option>
      </select>
      <div className="flex gap-2">
        <Btn variant="primary" onClick={save}><Check className="h-3 w-3" />Create</Btn>
        <Btn onClick={onCancel}><X className="h-3 w-3" /></Btn>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────── USERS */
/* ────────────────────────────────────────────────────────────── USER MODALS */
function CreateUserModal({
  onClose,
  onCreated,
  studios,
}: {
  onClose: () => void;
  onCreated: () => void;
  studios: { id: string; name: string }[];
}) {
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    password: "",
    confirm_password: "",
    role: "staff",
    department: "",
    studio_id: "",
    status: "active",
    language: "en",
    timezone: "Asia/Kolkata",
    notes: "",
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirm_password) {
      toast.error("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      await adminCreateUser({ data: form });
      toast.success("User created successfully!");
      onCreated();
      onClose();
    } catch (err: any) {
      toast.error(err.message || "Failed to create user");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-xl rounded-2xl border border-[var(--op-line-strong)] bg-[#121214] p-6 shadow-2xl text-white">
        <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
          <h3 className="text-base font-semibold flex items-center gap-2">
            <Shield className="h-4 w-4 text-[var(--op-brand)]" />
            Provision New User Account
          </h3>
          <button onClick={onClose} className="text-white/40 hover:text-white"><X className="h-4 w-4" /></button>
        </div>
        <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4 text-sm max-h-[70vh] overflow-y-auto pr-1">
          <div>
            <label className="text-xs text-white/50">First Name *</label>
            <input required value={form.first_name} onChange={e => setForm({...form, first_name: e.target.value})} className="mt-1.5 w-full h-9 rounded-lg bg-white/5 border border-white/10 px-3 outline-none focus:border-white/20" />
          </div>
          <div>
            <label className="text-xs text-white/50">Last Name *</label>
            <input required value={form.last_name} onChange={e => setForm({...form, last_name: e.target.value})} className="mt-1.5 w-full h-9 rounded-lg bg-white/5 border border-white/10 px-3 outline-none focus:border-white/20" />
          </div>
          <div className="col-span-2">
            <label className="text-xs text-white/50">Email Address *</label>
            <input required type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="mt-1.5 w-full h-9 rounded-lg bg-white/5 border border-white/10 px-3 outline-none focus:border-white/20" />
          </div>
          <div>
            <label className="text-xs text-white/50">Phone Number</label>
            <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="mt-1.5 w-full h-9 rounded-lg bg-white/5 border border-white/10 px-3 outline-none focus:border-white/20" placeholder="+91..." />
          </div>
          <div>
            <label className="text-xs text-white/50">Role</label>
            <select value={form.role} onChange={e => setForm({...form, role: e.target.value})} className="mt-1.5 w-full h-9 rounded-lg bg-[#141416] border border-white/10 px-3 outline-none focus:border-white/20">
              <option value="superadmin">Super Admin</option>
              <option value="admin">Owner / Admin</option>
              <option value="staff">Manager / Staff</option>
              <option value="photographer">Photographer</option>
              <option value="client">Client (Couple)</option>
              <option value="vendor">Vendor</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-white/50">Password *</label>
            <input required type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} className="mt-1.5 w-full h-9 rounded-lg bg-white/5 border border-white/10 px-3 outline-none focus:border-white/20" />
          </div>
          <div>
            <label className="text-xs text-white/50">Confirm Password *</label>
            <input required type="password" value={form.confirm_password} onChange={e => setForm({...form, confirm_password: e.target.value})} className="mt-1.5 w-full h-9 rounded-lg bg-white/5 border border-white/10 px-3 outline-none focus:border-white/20" />
          </div>
          <div>
            <label className="text-xs text-white/50">Department</label>
            <input value={form.department} onChange={e => setForm({...form, department: e.target.value})} className="mt-1.5 w-full h-9 rounded-lg bg-white/5 border border-white/10 px-3 outline-none focus:border-white/20" placeholder="e.g. Sales, Operations" />
          </div>
          <div>
            <label className="text-xs text-white/50">Studio / Tenant</label>
            <select value={form.studio_id} onChange={e => setForm({...form, studio_id: e.target.value})} className="mt-1.5 w-full h-9 rounded-lg bg-[#141416] border border-white/10 px-3 outline-none focus:border-white/20">
              <option value="">No Studio Assigned</option>
              {studios.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-white/50">Status</label>
            <select value={form.status} onChange={e => setForm({...form, status: e.target.value})} className="mt-1.5 w-full h-9 rounded-lg bg-[#141416] border border-white/10 px-3 outline-none focus:border-white/20">
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
              <option value="deactivated">Deactivated</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-white/50">Language</label>
            <input value={form.language} onChange={e => setForm({...form, language: e.target.value})} className="mt-1.5 w-full h-9 rounded-lg bg-white/5 border border-white/10 px-3 outline-none focus:border-white/20" />
          </div>
          <div>
            <label className="text-xs text-white/50">Timezone</label>
            <input value={form.timezone} onChange={e => setForm({...form, timezone: e.target.value})} className="mt-1.5 w-full h-9 rounded-lg bg-white/5 border border-white/10 px-3 outline-none focus:border-white/20" />
          </div>
          <div className="col-span-2">
            <label className="text-xs text-white/50">Notes / Audit Remarks</label>
            <textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="mt-1.5 w-full h-16 rounded-lg bg-white/5 border border-white/10 p-3 outline-none focus:border-white/20" />
          </div>
          <div className="col-span-2 flex justify-end gap-2 border-t border-white/5 pt-4 mt-2">
            <Btn onClick={onClose}>Cancel</Btn>
            <Btn onClick={() => {}} className="border-[var(--op-brand)]/50 bg-[var(--op-brand)]/20 text-white hover:bg-[var(--op-brand)]/30" disabled={loading}>
              {loading ? "Creating..." : "Create User"}
            </Btn>
          </div>
        </form>
      </div>
    </div>
  );
}

function EditUserModal({
  user,
  onClose,
  onUpdated,
  studios,
}: {
  user: any;
  onClose: () => void;
  onUpdated: () => void;
  studios: { id: string; name: string }[];
}) {
  const parts = (user.full_name || "").split(" ");
  const [form, setForm] = useState({
    userId: user.id,
    first_name: parts[0] || "",
    last_name: parts.slice(1).join(" ") || "",
    phone: user.phone || "",
    role: user.role || "staff",
    department: user.department || "",
    studio_id: user.studio_id || "",
    status: user.status || "active",
    language: user.language || "en",
    timezone: user.timezone || "UTC",
    notes: user.notes || "",
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await adminUpdateUser({ data: form });
      toast.success("User updated successfully!");
      onUpdated();
      onClose();
    } catch (err: any) {
      toast.error(err.message || "Failed to update user");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-xl rounded-2xl border border-[var(--op-line-strong)] bg-[#121214] p-6 shadow-2xl text-white">
        <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
          <h3 className="text-base font-semibold flex items-center gap-2">
            <Pencil className="h-4 w-4 text-[var(--op-brand)]" />
            Edit User Profile & Settings
          </h3>
          <button onClick={onClose} className="text-white/40 hover:text-white"><X className="h-4 w-4" /></button>
        </div>
        <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4 text-sm max-h-[70vh] overflow-y-auto pr-1">
          <div>
            <label className="text-xs text-white/50">First Name *</label>
            <input required value={form.first_name} onChange={e => setForm({...form, first_name: e.target.value})} className="mt-1.5 w-full h-9 rounded-lg bg-white/5 border border-white/10 px-3 outline-none focus:border-white/20" />
          </div>
          <div>
            <label className="text-xs text-white/50">Last Name *</label>
            <input required value={form.last_name} onChange={e => setForm({...form, last_name: e.target.value})} className="mt-1.5 w-full h-9 rounded-lg bg-white/5 border border-white/10 px-3 outline-none focus:border-white/20" />
          </div>
          <div>
            <label className="text-xs text-white/50">Phone Number</label>
            <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="mt-1.5 w-full h-9 rounded-lg bg-white/5 border border-white/10 px-3 outline-none focus:border-white/20" />
          </div>
          <div>
            <label className="text-xs text-white/50">Role</label>
            <select value={form.role} onChange={e => setForm({...form, role: e.target.value})} className="mt-1.5 w-full h-9 rounded-lg bg-[#141416] border border-white/10 px-3 outline-none focus:border-white/20">
              <option value="superadmin">Super Admin</option>
              <option value="admin">Owner / Admin</option>
              <option value="staff">Manager / Staff</option>
              <option value="photographer">Photographer</option>
              <option value="client">Client (Couple)</option>
              <option value="vendor">Vendor</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-white/50">Department</label>
            <input value={form.department} onChange={e => setForm({...form, department: e.target.value})} className="mt-1.5 w-full h-9 rounded-lg bg-white/5 border border-white/10 px-3 outline-none focus:border-white/20" />
          </div>
          <div>
            <label className="text-xs text-white/50">Studio / Tenant</label>
            <select value={form.studio_id} onChange={e => setForm({...form, studio_id: e.target.value})} className="mt-1.5 w-full h-9 rounded-lg bg-[#141416] border border-white/10 px-3 outline-none focus:border-white/20">
              <option value="">No Studio Assigned</option>
              {studios.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-white/50">Status</label>
            <select value={form.status} onChange={e => setForm({...form, status: e.target.value})} className="mt-1.5 w-full h-9 rounded-lg bg-[#141416] border border-white/10 px-3 outline-none focus:border-white/20">
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
              <option value="deactivated">Deactivated</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-white/50">Language</label>
            <input value={form.language} onChange={e => setForm({...form, language: e.target.value})} className="mt-1.5 w-full h-9 rounded-lg bg-white/5 border border-white/10 px-3 outline-none focus:border-white/20" />
          </div>
          <div>
            <label className="text-xs text-white/50">Timezone</label>
            <input value={form.timezone} onChange={e => setForm({...form, timezone: e.target.value})} className="mt-1.5 w-full h-9 rounded-lg bg-white/5 border border-white/10 px-3 outline-none focus:border-white/20" />
          </div>
          <div className="col-span-2">
            <label className="text-xs text-white/50">Notes</label>
            <textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="mt-1.5 w-full h-16 rounded-lg bg-white/5 border border-white/10 p-3 outline-none focus:border-white/20" />
          </div>
          <div className="col-span-2 flex justify-end gap-2 border-t border-white/5 pt-4 mt-2">
            <Btn onClick={onClose}>Cancel</Btn>
            <Btn onClick={() => {}} className="border-[var(--op-brand)]/50 bg-[var(--op-brand)]/20 text-white hover:bg-[var(--op-brand)]/30" disabled={loading}>
              {loading ? "Saving..." : "Save Changes"}
            </Btn>
          </div>
        </form>
      </div>
    </div>
  );
}

function ResetPasswordModal({
  user,
  onClose,
}: {
  user: any;
  onClose: () => void;
}) {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await adminResetPassword({ data: { userId: user.id, password } });
      toast.success(`Password for ${user.email} updated successfully!`);
      onClose();
    } catch (err: any) {
      toast.error(err.message || "Failed to reset password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-sm rounded-2xl border border-[var(--op-line-strong)] bg-[#121214] p-6 shadow-2xl text-white">
        <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
          <h3 className="text-base font-semibold flex items-center gap-2">
            <Lock className="h-4 w-4 text-amber-400" />
            Reset User Password
          </h3>
          <button onClick={onClose} className="text-white/40 hover:text-white"><X className="h-4 w-4" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          <p className="text-white/60 text-xs">Resetting password for: <span className="font-semibold text-white">{user.email}</span></p>
          <div>
            <label className="text-xs text-white/50">New Password *</label>
            <input required type="password" value={password} onChange={e => setPassword(e.target.value)} className="mt-1.5 w-full h-9 rounded-lg bg-white/5 border border-white/10 px-3 outline-none focus:border-white/20" />
          </div>
          <div className="flex justify-end gap-2 border-t border-white/5 pt-4 mt-2">
            <Btn onClick={onClose}>Cancel</Btn>
            <Btn onClick={() => {}} className="border-amber-400/40 bg-amber-400/10 text-amber-200 hover:bg-amber-400/20" disabled={loading}>
              {loading ? "Resetting..." : "Reset Password"}
            </Btn>
          </div>
        </form>
      </div>
    </div>
  );
}

function ConfirmActionModal({
  user,
  action,
  onClose,
  onConfirmed,
}: {
  user: any;
  action: "logout" | "delete" | "restore";
  onClose: () => void;
  onConfirmed: () => void;
}) {
  const [loading, setLoading] = useState(false);

  const title = action === "logout" ? "Force Global Sign-Out"
    : action === "delete" ? "Soft Delete User Account"
    : "Restore User Account";

  const description = action === "logout" ? `Are you sure you want to force sign-out ${user.full_name || user.email} from all devices and clear their active sessions?`
    : action === "delete" ? `Are you sure you want to soft delete ${user.full_name || user.email}? Their profile will be marked as deleted but preserved for audit.`
    : `Are you sure you want to restore ${user.full_name || user.email}? They will be able to access the platform immediately.`;

  const btnText = action === "logout" ? "Force Logout"
    : action === "delete" ? "Soft Delete"
    : "Restore";

  const btnTone = action === "delete" ? "danger" : "primary";

  const handleConfirm = async () => {
    setLoading(true);
    try {
      if (action === "logout") {
        await adminForceLogout({ data: { userId: user.id } });
        toast.success(`Successfully logged out ${user.email} globally.`);
      } else if (action === "delete") {
        await adminSoftDeleteUser({ data: { userId: user.id } });
        toast.success(`Successfully soft deleted ${user.email}.`);
      } else if (action === "restore") {
        await adminRestoreUser({ data: { userId: user.id } });
        toast.success(`Successfully restored ${user.email}.`);
      }
      onConfirmed();
      onClose();
    } catch (err: any) {
      toast.error(err.message || "Action failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-sm rounded-2xl border border-[var(--op-line-strong)] bg-[#121214] p-6 shadow-2xl text-white">
        <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
          <h3 className="text-base font-semibold flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-rose-400" />
            {title}
          </h3>
          <button onClick={onClose} className="text-white/40 hover:text-white"><X className="h-4 w-4" /></button>
        </div>
        <div className="space-y-4 text-sm">
          <p className="text-white/70 text-xs leading-relaxed">{description}</p>
          <div className="flex justify-end gap-2 border-t border-white/5 pt-4 mt-2">
            <Btn onClick={onClose}>Cancel</Btn>
            <Btn onClick={handleConfirm} variant={btnTone} disabled={loading}>
              {loading ? "Processing..." : btnText}
            </Btn>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────── USERS */
function UsersTab({ query }: { query: string }) {
  const [rows, setRows] = useState<(any)[]>([]);
  const [studios, setStudios] = useState<{ id: string; name: string }[]>([]);
  const [generating, setGenerating] = useState(false);
  const [activeModal, setActiveModal] = useState<{
    type: "create" | "edit" | "password" | "logout" | "delete" | "restore" | null;
    user?: any;
  }>({ type: null });

  const loadData = async () => {
    const [{ data: p }, { data: r }, { data: s }] = await Promise.all([
      supabase.from("profiles").select("*, studios(name)").order("created_at", { ascending: false }),
      supabase.from("user_roles").select("user_id,role"),
      supabase.from("studios").select("id,name"),
    ]);

    const roleMap = new Map((r || []).map((x: any) => [x.user_id, x.role]));
    setRows(
      (p || []).map((x: any) => ({
        ...x,
        studio_name: x.studios?.name || x.studio || "—",
        role: roleMap.get(x.id),
        status: x.preferences?.status || "active",
        department: x.preferences?.department || "",
        notes: x.preferences?.notes || "",
        language: x.preferences?.language || "en",
        timezone: x.preferences?.timezone || "UTC",
      }))
    );
    setStudios(s || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleGenerateDemos = async () => {
    setGenerating(true);
    try {
      await adminGenerateDemoUsers();
      toast.success("Successfully generated 10 demo users!");
      loadData();
    } catch (err: any) {
      toast.error(err.message || "Failed to generate demo users");
    } finally {
      setGenerating(false);
    }
  };

  const filtered = rows.filter(
    (r) =>
      !query ||
      r.email?.toLowerCase().includes(query.toLowerCase()) ||
      r.full_name?.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex items-center justify-between border-b border-white/5 px-5 py-4">
          <h2 className="text-sm font-medium flex items-center gap-2">
            <Users className="h-4 w-4 text-white/60" />
            Users <span className="ml-2 text-xs text-white/40">{filtered.length}</span>
          </h2>
          <div className="flex gap-2">
            {import.meta.env.VITE_APP_ENV === "development" && (
              <Btn onClick={handleGenerateDemos} disabled={generating} className="border-purple-500/50 bg-purple-500/10 text-purple-200 hover:bg-purple-500/20">
                <RefreshCw className={`h-3 w-3 ${generating ? "animate-spin" : ""}`} />
                Generate Demo Users
              </Btn>
            )}
            <Btn onClick={() => setActiveModal({ type: "create" })} variant="primary">
              <Plus className="h-3.5 w-3.5" />
              Create User
            </Btn>
          </div>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-white/[0.02] text-[11px] uppercase tracking-widest text-white/40">
            <tr>
              <th className="px-5 py-3 text-left font-medium">User</th>
              <th className="px-5 py-3 text-left font-medium">Email</th>
              <th className="px-5 py-3 text-left font-medium">Studio / Dept</th>
              <th className="px-5 py-3 text-left font-medium">Role</th>
              <th className="px-5 py-3 text-left font-medium">Status</th>
              <th className="px-5 py-3 text-[11px] text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((u) => (
              <tr key={u.id} className={`border-t border-white/5 hover:bg-white/[0.03] ${u.deleted_at ? "opacity-50 bg-red-950/5" : ""}`}>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[var(--op-brand)] to-purple-500 text-[11px] font-semibold text-white">
                      {(u.full_name || u.email).slice(0, 1).toUpperCase()}
                    </span>
                    <div>
                      <span className="font-medium block">{u.full_name || "—"}</span>
                      {u.deleted_at && <span className="text-[10px] text-rose-400 font-semibold uppercase tracking-wider block">Soft Deleted</span>}
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3 text-white/60">{u.email}</td>
                <td className="px-5 py-3 text-white/60">
                  <span className="block font-medium">{u.studio_name}</span>
                  {u.department && <span className="text-[10.5px] text-white/30 block">{u.department}</span>}
                </td>
                <td className="px-5 py-3">
                  <Pill tone={u.role === "superadmin" ? "rose" : u.role === "admin" ? "blue" : "gray"}>
                    {u.role || "member"}
                  </Pill>
                </td>
                <td className="px-5 py-3">
                  <Pill tone={u.status === "active" ? "green" : u.status === "suspended" ? "amber" : "rose"}>
                    {u.status}
                  </Pill>
                </td>
                <td className="px-5 py-3 text-right">
                  <div className="inline-flex gap-1.5">
                    <Btn onClick={() => setActiveModal({ type: "edit", user: u })} title="Edit profile">
                      <Pencil className="h-3 w-3" />
                    </Btn>
                    <Btn onClick={() => setActiveModal({ type: "password", user: u })} title="Reset password">
                      <Lock className="h-3 w-3 text-amber-300" />
                    </Btn>
                    <Btn onClick={() => setActiveModal({ type: "logout", user: u })} title="Force logout">
                      <LogOut className="h-3 w-3 text-rose-300" />
                    </Btn>
                    {u.deleted_at ? (
                      <Btn onClick={() => setActiveModal({ type: "restore", user: u })} variant="primary" title="Restore User">
                        <Check className="h-3 w-3 text-green-300" />
                      </Btn>
                    ) : (
                      <Btn onClick={() => setActiveModal({ type: "delete", user: u })} variant="danger" title="Soft Delete User">
                        <Trash2 className="h-3 w-3" />
                      </Btn>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {/* Render Dialog Modals */}
      {activeModal.type === "create" && (
        <CreateUserModal studios={studios} onClose={() => setActiveModal({ type: null })} onCreated={loadData} />
      )}
      {activeModal.type === "edit" && (
        <EditUserModal user={activeModal.user} studios={studios} onClose={() => setActiveModal({ type: null })} onUpdated={loadData} />
      )}
      {activeModal.type === "password" && (
        <ResetPasswordModal user={activeModal.user} onClose={() => setActiveModal({ type: null })} />
      )}
      {activeModal.type && ["logout", "delete", "restore"].includes(activeModal.type) && (
        <ConfirmActionModal
          user={activeModal.user}
          action={activeModal.type as any}
          onClose={() => setActiveModal({ type: null })}
          onConfirmed={loadData}
        />
      )}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────── SUBS */
function SubsTab() {
  const [rows, setRows] = useState<(Subscription & { studio?: string })[]>([]);
  const load = async () => {
    const { data } = await supabase.from("subscriptions").select("*, studios(name)").order("amount", { ascending: false });
    setRows((data || []).map((x: any) => ({ ...x, studio: x.studios?.name })));
  };
  useEffect(() => { load(); }, []);
  const setStatus = async (id: string, status: string) => { await supabase.from("subscriptions").update({ status }).eq("id", id); load(); };
  return (
    <Card>
      <div className="flex items-center justify-between border-b border-white/5 px-5 py-4">
        <h2 className="text-sm font-medium">Subscriptions</h2>
        <span className="text-xs text-white/40">MRR {inr(rows.filter((r) => r.status === "active").reduce((a, x) => a + Number(x.amount), 0))}</span>
      </div>
      <table className="w-full text-sm">
        <thead className="bg-white/[0.02] text-[11px] uppercase tracking-widest text-white/40">
          <tr>
            <th className="px-5 py-3 text-left font-medium">Studio</th>
            <th className="px-5 py-3 text-left font-medium">Plan</th>
            <th className="px-5 py-3 text-left font-medium">Amount</th>
            <th className="px-5 py-3 text-left font-medium">Renews</th>
            <th className="px-5 py-3 text-left font-medium">Status</th>
            <th className="px-5 py-3 text-right"></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-t border-white/5">
              <td className="px-5 py-3 font-medium">{r.studio}</td>
              <td className="px-5 py-3 text-white/60">{r.plan}</td>
              <td className="px-5 py-3 text-white/80">{inr(Number(r.amount))}</td>
              <td className="px-5 py-3 text-[11px] text-white/40">{r.renews_at ? new Date(r.renews_at).toLocaleDateString() : "—"}</td>
              <td className="px-5 py-3">
                <Pill tone={r.status === "active" ? "green" : r.status === "trialing" ? "blue" : "rose"}>{r.status}</Pill>
              </td>
              <td className="px-5 py-3 text-right">
                <div className="inline-flex gap-1">
                  <Btn onClick={() => setStatus(r.id, "active")}>Activate</Btn>
                  <Btn onClick={() => setStatus(r.id, "past_due")}>Past-due</Btn>
                  <Btn variant="danger" onClick={() => setStatus(r.id, "canceled")}>Cancel</Btn>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

/* ────────────────────────────────────────────────────────────── TEMPLATES */
function TemplatesTab({ query }: { query: string }) {
  const [rows, setRows] = useState<Template[]>([]);
  const [creating, setCreating] = useState(false);
  const [nf, setNf] = useState({ name: "", category: "Wedding" });
  const load = async () => { const { data } = await supabase.from("templates").select("*").order("uses", { ascending: false }); setRows(data || []); };
  useEffect(() => { load(); }, []);
  const togglePub = async (r: Template) => { await supabase.from("templates").update({ published: !r.published }).eq("id", r.id); load(); };
  const del = async (id: string) => { if (!confirm("Delete template?")) return; await supabase.from("templates").delete().eq("id", id); load(); };
  const create = async () => { if (!nf.name) return; await supabase.from("templates").insert(nf); setCreating(false); setNf({ name: "", category: "Wedding" }); load(); };
  const filtered = rows.filter((r) => !query || r.name.toLowerCase().includes(query.toLowerCase()));
  return (
    <Card>
      <div className="flex items-center justify-between border-b border-white/5 px-5 py-4">
        <h2 className="text-sm font-medium">Templates & themes</h2>
        <Btn variant="primary" onClick={() => setCreating(true)}><Plus className="h-3 w-3" />New template</Btn>
      </div>
      {creating && (
        <div className="grid gap-2 border-b border-white/5 bg-white/[0.02] p-4 md:grid-cols-[2fr_1fr_auto]">
          <Input placeholder="Template name" value={nf.name} onChange={(e) => setNf({ ...nf, name: e.target.value })} />
          <select value={nf.category} onChange={(e) => setNf({ ...nf, category: e.target.value })} className="rounded-lg border border-[var(--op-line-strong)] bg-white/5 px-3 py-2 text-sm text-white">
            <option>Wedding</option><option>Sangeet</option><option>Reception</option><option>STD</option><option>Engagement</option>
          </select>
          <div className="flex gap-2"><Btn variant="primary" onClick={create}><Check className="h-3 w-3" />Create</Btn><Btn onClick={() => setCreating(false)}><X className="h-3 w-3" /></Btn></div>
        </div>
      )}
      <div className="grid gap-3 p-5 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((t) => (
          <div key={t.id} className="rounded-2xl border border-[var(--op-line-strong)] bg-white/[0.02] p-4">
            <div className="mb-3 flex h-32 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--op-brand)]/30 via-purple-500/20 to-rose-500/20 text-3xl font-semibold text-white/80">{t.name.slice(0, 1)}</div>
            <div className="flex items-start justify-between">
              <div>
                <div className="text-sm font-medium">{t.name}</div>
                <div className="text-[11px] text-white/40">{t.category} · {t.uses} uses</div>
              </div>
              <Pill tone={t.published ? "green" : "gray"}>{t.published ? "Live" : "Draft"}</Pill>
            </div>
            <div className="mt-3 flex gap-2">
              <Btn onClick={() => togglePub(t)}>{t.published ? "Unpublish" : "Publish"}</Btn>
              <Btn variant="danger" onClick={() => del(t.id)}><Trash2 className="h-3 w-3" /></Btn>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

/* ────────────────────────────────────────────────────────────── DOMAINS */
function DomainsTab({ query }: { query: string }) {
  const [rows, setRows] = useState<(Domain & { studio?: string })[]>([]);
  const load = async () => {
    const { data } = await supabase.from("domains").select("*, studios(name)").order("created_at", { ascending: false });
    setRows((data || []).map((x: any) => ({ ...x, studio: x.studios?.name })));
  };
  useEffect(() => { load(); }, []);
  const verify = async (d: Domain) => { await supabase.from("domains").update({ verified: !d.verified, ssl: !d.verified }).eq("id", d.id); load(); };
  const del = async (id: string) => { await supabase.from("domains").delete().eq("id", id); load(); };
  const filtered = rows.filter((r) => !query || r.domain.includes(query.toLowerCase()));
  return (
    <Card>
      <div className="flex items-center justify-between border-b border-white/5 px-5 py-4">
        <h2 className="text-sm font-medium">Domains</h2>
        <span className="text-xs text-white/40">{filtered.filter((r) => r.verified).length}/{filtered.length} verified</span>
      </div>
      <table className="w-full text-sm">
        <thead className="bg-white/[0.02] text-[11px] uppercase tracking-widest text-white/40">
          <tr><th className="px-5 py-3 text-left font-medium">Domain</th><th className="px-5 py-3 text-left font-medium">Studio</th><th className="px-5 py-3 text-left font-medium">Verified</th><th className="px-5 py-3 text-left font-medium">SSL</th><th className="px-5 py-3 text-right"></th></tr>
        </thead>
        <tbody>
          {filtered.map((d) => (
            <tr key={d.id} className="border-t border-white/5">
              <td className="px-5 py-3 font-mono text-xs text-white/80">{d.domain}</td>
              <td className="px-5 py-3 text-white/60">{d.studio}</td>
              <td className="px-5 py-3">{d.verified ? <Pill tone="green"><CheckCircle2 className="h-3 w-3" />Yes</Pill> : <Pill tone="amber"><AlertTriangle className="h-3 w-3" />Pending</Pill>}</td>
              <td className="px-5 py-3">{d.ssl ? <Pill tone="green">Active</Pill> : <Pill tone="gray">—</Pill>}</td>
              <td className="px-5 py-3 text-right"><div className="inline-flex gap-1"><Btn onClick={() => verify(d)}>{d.verified ? "Unverify" : "Verify"}</Btn><Btn variant="danger" onClick={() => del(d.id)}><Trash2 className="h-3 w-3" /></Btn></div></td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

/* ────────────────────────────────────────────────────────────── STORAGE */
function StorageTab() {
  const [rows, setRows] = useState<Studio[]>([]);
  useEffect(() => { (async () => { const { data } = await supabase.from("studios").select("*").order("storage_gb", { ascending: false }); setRows(data || []); })(); }, []);
  const total = rows.reduce((a, x) => a + Number(x.storage_gb), 0);
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-5"><div className="text-[11px] uppercase tracking-widest text-white/40">Total used</div><div className="mt-1 text-2xl font-semibold">{total.toFixed(1)} GB</div><div className="mt-1 text-[11px] text-white/50">Across all tenants</div></Card>
        <Card className="p-5"><div className="text-[11px] uppercase tracking-widest text-white/40">Est. R2 cost</div><div className="mt-1 text-2xl font-semibold">${(total * 0.015).toFixed(2)}/mo</div><div className="mt-1 text-[11px] text-white/50">at $0.015/GB</div></Card>
        <Card className="p-5"><div className="text-[11px] uppercase tracking-widest text-white/40">Top consumer</div><div className="mt-1 text-2xl font-semibold">{rows[0]?.name || "—"}</div><div className="mt-1 text-[11px] text-white/50">{rows[0]?.storage_gb || 0} GB</div></Card>
      </div>
      <Card>
        <div className="flex items-center justify-between border-b border-white/5 px-5 py-4"><h2 className="text-sm font-medium">Storage by studio</h2></div>
        <div className="p-5 space-y-3">
          {rows.map((r) => {
            const pct = total ? (Number(r.storage_gb) / total) * 100 : 0;
            return (
              <div key={r.id}>
                <div className="mb-1 flex items-center justify-between text-xs"><span>{r.name}</span><span className="text-white/50">{r.storage_gb} GB · {pct.toFixed(1)}%</span></div>
                <div className="h-2 overflow-hidden rounded-full bg-white/5"><div className="h-full bg-gradient-to-r from-[var(--op-brand)] to-purple-500" style={{ width: `${pct}%` }} /></div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────── COUPONS */
function CouponsTab({ query }: { query: string }) {
  const [rows, setRows] = useState<Coupon[]>([]);
  const [creating, setCreating] = useState(false);
  const [nf, setNf] = useState({ code: "", percent_off: 10 });
  const load = async () => { const { data } = await supabase.from("coupons").select("*").order("created_at", { ascending: false }); setRows(data || []); };
  useEffect(() => { load(); }, []);
  const toggle = async (c: Coupon) => { await supabase.from("coupons").update({ active: !c.active }).eq("id", c.id); load(); };
  const del = async (id: string) => { await supabase.from("coupons").delete().eq("id", id); load(); };
  const create = async () => { if (!nf.code) return; await supabase.from("coupons").insert({ code: nf.code.toUpperCase(), percent_off: Number(nf.percent_off) }); setCreating(false); setNf({ code: "", percent_off: 10 }); load(); };
  const filtered = rows.filter((r) => !query || r.code.toLowerCase().includes(query.toLowerCase()));
  return (
    <Card>
      <div className="flex items-center justify-between border-b border-white/5 px-5 py-4">
        <h2 className="text-sm font-medium">Coupons</h2>
        <Btn variant="primary" onClick={() => setCreating(true)}><Plus className="h-3 w-3" />New coupon</Btn>
      </div>
      {creating && (
        <div className="grid gap-2 border-b border-white/5 bg-white/[0.02] p-4 md:grid-cols-[2fr_1fr_auto]">
          <Input placeholder="CODE" value={nf.code} onChange={(e) => setNf({ ...nf, code: e.target.value })} />
          <Input type="number" placeholder="% off" value={nf.percent_off} onChange={(e) => setNf({ ...nf, percent_off: Number(e.target.value) })} />
          <div className="flex gap-2"><Btn variant="primary" onClick={create}><Check className="h-3 w-3" />Create</Btn><Btn onClick={() => setCreating(false)}><X className="h-3 w-3" /></Btn></div>
        </div>
      )}
      <table className="w-full text-sm">
        <thead className="bg-white/[0.02] text-[11px] uppercase tracking-widest text-white/40">
          <tr><th className="px-5 py-3 text-left font-medium">Code</th><th className="px-5 py-3 text-left font-medium">% off</th><th className="px-5 py-3 text-left font-medium">Redemptions</th><th className="px-5 py-3 text-left font-medium">Expires</th><th className="px-5 py-3 text-left font-medium">Status</th><th className="px-5 py-3 text-right"></th></tr>
        </thead>
        <tbody>
          {filtered.map((c) => (
            <tr key={c.id} className="border-t border-white/5">
              <td className="px-5 py-3 font-mono text-xs text-white/80">{c.code}</td>
              <td className="px-5 py-3 text-white/80">{c.percent_off}%</td>
              <td className="px-5 py-3 text-white/60">{c.redemptions}</td>
              <td className="px-5 py-3 text-[11px] text-white/40">{c.expires_at ? new Date(c.expires_at).toLocaleDateString() : "Never"}</td>
              <td className="px-5 py-3"><Pill tone={c.active ? "green" : "gray"}>{c.active ? "Active" : "Off"}</Pill></td>
              <td className="px-5 py-3 text-right"><div className="inline-flex gap-1"><Btn onClick={() => toggle(c)}>{c.active ? "Disable" : "Enable"}</Btn><Btn variant="danger" onClick={() => del(c.id)}><Trash2 className="h-3 w-3" /></Btn></div></td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

/* ────────────────────────────────────────────────────────────── SUPPORT */
function SupportTab({ query }: { query: string }) {
  const [rows, setRows] = useState<(Ticket & { studio?: string })[]>([]);
  const load = async () => {
    const { data } = await supabase.from("support_tickets").select("*, studios(name)").order("created_at", { ascending: false });
    setRows((data || []).map((x: any) => ({ ...x, studio: x.studios?.name })));
  };
  useEffect(() => { load(); }, []);
  const setStatus = async (id: string, status: string) => { await supabase.from("support_tickets").update({ status }).eq("id", id); load(); };
  const del = async (id: string) => { await supabase.from("support_tickets").delete().eq("id", id); load(); };
  const filtered = rows.filter((r) => !query || r.subject.toLowerCase().includes(query.toLowerCase()) || r.requester_email?.toLowerCase().includes(query.toLowerCase()));
  return (
    <Card>
      <div className="flex items-center justify-between border-b border-white/5 px-5 py-4">
        <h2 className="text-sm font-medium">Support tickets</h2>
        <span className="text-xs text-white/40">{filtered.filter((r) => r.status === "open").length} open</span>
      </div>
      <table className="w-full text-sm">
        <thead className="bg-white/[0.02] text-[11px] uppercase tracking-widest text-white/40">
          <tr><th className="px-5 py-3 text-left font-medium">Subject</th><th className="px-5 py-3 text-left font-medium">Studio</th><th className="px-5 py-3 text-left font-medium">Requester</th><th className="px-5 py-3 text-left font-medium">Priority</th><th className="px-5 py-3 text-left font-medium">Status</th><th className="px-5 py-3 text-right"></th></tr>
        </thead>
        <tbody>
          {filtered.map((t) => (
            <tr key={t.id} className="border-t border-white/5">
              <td className="px-5 py-3">{t.subject}</td>
              <td className="px-5 py-3 text-white/60">{t.studio || "—"}</td>
              <td className="px-5 py-3 text-white/60">{t.requester_email}</td>
              <td className="px-5 py-3"><Pill tone={t.priority === "urgent" ? "rose" : t.priority === "high" ? "amber" : "gray"}>{t.priority}</Pill></td>
              <td className="px-5 py-3"><Pill tone={t.status === "open" ? "blue" : t.status === "resolved" ? "green" : "amber"}>{t.status}</Pill></td>
              <td className="px-5 py-3 text-right">
                <div className="inline-flex gap-1">
                  <Btn onClick={() => setStatus(t.id, "pending")}>Pending</Btn>
                  <Btn onClick={() => setStatus(t.id, "resolved")}>Resolve</Btn>
                  <Btn variant="danger" onClick={() => del(t.id)}><Trash2 className="h-3 w-3" /></Btn>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
