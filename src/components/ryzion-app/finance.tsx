import { motion } from "motion/react";
import { Layout } from "./shell";
import { Plus, Download, Send, Wallet, CreditCard, TrendingUp, Clock, CheckCircle2, AlertTriangle, ArrowUpRight, ArrowDownRight } from "lucide-react";

const invoices = [
  { id: "INV-2026-0142", client: "Aarav × Sneha", amount: 460000, date: "Oct 30", status: "Sent", tint: "border-[var(--op-brand)]/30 bg-[var(--op-brand)]/10 text-[#a8bcff]" },
  { id: "INV-2026-0141", client: "Rohan × Priya", amount: 240000, date: "Oct 22", status: "Paid", tint: "border-emerald-400/30 bg-emerald-400/10 text-emerald-200" },
  { id: "INV-2026-0140", client: "Dev × Ananya", amount: 180000, date: "Oct 18", status: "Overdue", tint: "border-rose-400/30 bg-rose-400/10 text-rose-200" },
  { id: "INV-2026-0139", client: "Ishan × Riya", amount: 96000, date: "Oct 12", status: "Paid", tint: "border-emerald-400/30 bg-emerald-400/10 text-emerald-200" },
  { id: "INV-2026-0138", client: "Vikram × Tara", amount: 520000, date: "Oct 10", status: "Draft", tint: "border-[var(--op-line-strong)] bg-white/5 text-white/60" },
];

const payments = [
  { method: "Razorpay UPI", amount: "₹1,20,000", client: "Rohan × Priya", time: "2h ago", icon: "UPI" },
  { method: "NEFT", amount: "₹4,60,000", client: "Aarav × Sneha", time: "1d ago", icon: "NB" },
  { method: "Razorpay Card", amount: "₹96,000", client: "Ishan × Riya", time: "3d ago", icon: "CC" },
  { method: "Cash · logged", amount: "₹40,000", client: "Meera venue advance", time: "5d ago", icon: "$" },
];

export function FinancePage() {
  return (
    <Layout activePath="/app/finance" breadcrumb={["Studio", "Finance"]}>
      <div className="mb-8 flex items-end justify-between">
        <div>
          <h1 className="text-4xl font-semibold tracking-tight">Finance</h1>
          <p className="mt-2 text-sm text-white/50">₹14.2L collected · ₹8.6L outstanding · 1 invoice overdue</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--op-line-strong)] bg-white/5 px-3 py-2 text-xs"><Download className="h-3.5 w-3.5" />Export GST</button>
          <button className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-medium text-black"><Plus className="h-3.5 w-3.5" />New invoice</button>
        </div>
      </div>

      <div className="mb-8 grid gap-4 md:grid-cols-4">
        {[
          { icon: Wallet, label: "Collected (30d)", value: "₹14.2L", trend: "+22%", up: true, tint: "from-emerald-400 to-teal-300" },
          { icon: Clock, label: "Outstanding", value: "₹8.6L", trend: "12 invoices", up: null, tint: "from-amber-300 to-rose-300" },
          { icon: AlertTriangle, label: "Overdue", value: "₹1.8L", trend: "1 client · 8d", up: false, tint: "from-rose-400 to-orange-300" },
          { icon: TrendingUp, label: "Avg. days to pay", value: "6.4", trend: "−1.2d", up: true, tint: "from-[var(--op-brand)] to-purple-500" },
        ].map((k, i) => (
          <motion.div key={k.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
            className="relative overflow-hidden rounded-3xl border border-[var(--op-line-strong)] bg-white/[0.03] p-5 backdrop-blur-xl">
            <div className={`absolute -right-12 -top-12 h-32 w-32 rounded-full bg-gradient-to-br ${k.tint} opacity-15 blur-2xl`} />
            <k.icon className="h-4 w-4 text-white/70" />
            <div className="mt-3 text-[11px] uppercase tracking-widest text-white/40">{k.label}</div>
            <div className="mt-1 text-2xl font-semibold">{k.value}</div>
            <div className={`mt-1 inline-flex items-center gap-1 text-[11px] ${k.up === null ? "text-white/50" : k.up ? "text-emerald-300" : "text-rose-300"}`}>
              {k.up === true && <ArrowUpRight className="h-3 w-3" />}{k.up === false && <ArrowDownRight className="h-3 w-3" />}{k.trend}
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="overflow-hidden rounded-3xl border border-[var(--op-line-strong)] bg-white/[0.03] backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-white/5 px-5 py-4">
            <h2 className="text-sm font-medium">Invoices</h2>
            <div className="flex gap-1.5 text-[10px]">
              {["All", "Sent", "Paid", "Overdue"].map((t, i) => <button key={t} className={`rounded-full px-2 py-0.5 ${i === 0 ? "bg-white text-black" : "border border-[var(--op-line-strong)]"}`}>{t}</button>)}
            </div>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-white/[0.02] text-[11px] uppercase tracking-widest text-white/40">
              <tr><th className="px-5 py-3 text-left font-medium">Invoice</th><th className="px-5 py-3 text-left font-medium">Client</th><th className="px-5 py-3 text-right font-medium">Amount</th><th className="px-5 py-3 text-left font-medium">Due</th><th className="px-5 py-3 text-left font-medium">Status</th><th className="px-5 py-3"></th></tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id} className="border-t border-white/5 hover:bg-white/[0.03]">
                  <td className="px-5 py-3 font-mono text-[11px]">{inv.id}</td>
                  <td className="px-5 py-3 font-medium">{inv.client}</td>
                  <td className="px-5 py-3 text-right">₹{inv.amount.toLocaleString("en-IN")}</td>
                  <td className="px-5 py-3 text-white/60">{inv.date}</td>
                  <td className="px-5 py-3"><span className={`rounded-full border px-2 py-0.5 text-[10px] ${inv.tint}`}>{inv.status}</span></td>
                  <td className="px-5 py-3 text-right">
                    <button className="inline-flex items-center gap-1 rounded-lg border border-[var(--op-line-strong)] bg-white/5 px-2 py-1 text-[10px]"><Send className="h-3 w-3" />Remind</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-6">
          <div className="rounded-3xl border border-[var(--op-line-strong)] bg-white/[0.03] p-5 backdrop-blur-xl">
            <h2 className="mb-3 inline-flex items-center gap-2 text-sm font-medium"><CreditCard className="h-4 w-4" />Recent payments</h2>
            <div className="space-y-2">
              {payments.map((p) => (
                <div key={p.method + p.time} className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-3">
                  <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400/25 to-teal-300/25 text-[11px] font-semibold text-emerald-200">{p.icon}</div>
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between text-sm"><span className="truncate">{p.method}</span><span className="font-medium">{p.amount}</span></div>
                    <div className="mt-0.5 text-[11px] text-white/40">{p.client} · {p.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-[var(--op-line-strong)] bg-white/[0.03] p-5 backdrop-blur-xl">
            <h2 className="mb-4 text-sm font-medium">GST · Q3 FY26</h2>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[["Output GST", "₹2.28L"], ["Input GST", "₹42K"], ["Net payable", "₹1.86L"], ["Return due", "Oct 20"]].map(([k, v]) => (
                <div key={k} className="rounded-lg border border-white/5 bg-white/[0.02] p-3">
                  <div className="text-white/40 text-[10px]">{k}</div>
                  <div className="mt-1 font-medium">{v}</div>
                </div>
              ))}
            </div>
            <button className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-white py-2 text-xs font-medium text-black"><CheckCircle2 className="h-3.5 w-3.5" />File GSTR-1</button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
