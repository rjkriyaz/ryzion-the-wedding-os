import { motion } from "motion/react";
import { Layout } from "./shell";
import { PreviewBanner } from "./preview-banner";
import { Store, Star, Calendar, DollarSign, Camera, TrendingUp, Package, MessageCircle, CheckCircle2, Clock, Award } from "lucide-react";

const bookings = [
  { couple: "Aarav × Sneha", event: "Wedding photography", date: "Dec 14, 2026", value: "₹3,20,000", status: "Confirmed" },
  { couple: "Rohan × Priya", event: "Sangeet coverage", date: "Jan 08, 2027", value: "₹1,80,000", status: "Pending" },
  { couple: "Vikram × Tara", event: "Full wedding", date: "Mar 30, 2027", value: "₹4,50,000", status: "Draft" },
];

export function VendorPortalPage() {
  return (
    <Layout activePath="/app/vendor" breadcrumb={["Vendor", "Frame & Feather"]}>
      
      <PreviewBanner />
<div className="mb-8 flex items-end justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-[11px] text-amber-200">
            <Award className="h-3 w-3" />Verified Pro · Top 5% in Chennai
          </div>
          <h1 className="text-4xl font-semibold tracking-tight">Frame & Feather</h1>
          <p className="mt-2 text-sm text-white/50">Wedding photography · 128 weddings · 4.9 ★ average · 18 leads this month</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="rounded-xl border border-[var(--op-line-strong)] bg-white/5 px-3 py-2 text-xs">View public profile</button>
          <button className="rounded-xl bg-white px-3 py-2 text-xs font-medium text-black">Boost listing</button>
        </div>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { icon: TrendingUp, label: "Earnings YTD", value: "₹42.6L", trend: "+18% vs 2025" },
          { icon: Calendar, label: "Bookings", value: "24", trend: "6 pending confirm" },
          { icon: Star, label: "Rating", value: "4.94", trend: "112 reviews" },
          { icon: Package, label: "Availability", value: "18 days", trend: "next 90 days" },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-[var(--op-line-strong)] bg-white/[0.03] p-5 backdrop-blur-xl">
            <s.icon className="h-4 w-4 text-[var(--op-brand)]" />
            <div className="mt-3 text-[11px] uppercase tracking-widest text-white/40">{s.label}</div>
            <div className="mt-1 text-2xl font-semibold">{s.value}</div>
            <div className="text-[11px] text-white/50">{s.trend}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="overflow-hidden rounded-3xl border border-[var(--op-line-strong)] bg-white/[0.03] backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-white/5 px-5 py-4">
            <h2 className="text-sm font-medium">Bookings</h2>
            <button className="text-xs text-white/50">View all →</button>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-white/[0.02] text-[11px] uppercase tracking-widest text-white/40">
              <tr><th className="px-5 py-3 text-left font-medium">Couple</th><th className="px-5 py-3 text-left font-medium">Event</th><th className="px-5 py-3 text-left font-medium">Date</th><th className="px-5 py-3 text-left font-medium">Value</th><th className="px-5 py-3 text-left font-medium">Status</th></tr>
            </thead>
            <tbody>
              {bookings.map((b, i) => (
                <motion.tr key={b.couple} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }} className="border-t border-white/5 hover:bg-white/[0.03]">
                  <td className="px-5 py-3 font-medium">{b.couple}</td>
                  <td className="px-5 py-3 text-white/60">{b.event}</td>
                  <td className="px-5 py-3 text-white/60">{b.date}</td>
                  <td className="px-5 py-3">{b.value}</td>
                  <td className="px-5 py-3"><span className={`rounded-full border px-2 py-0.5 text-[10px] ${b.status === "Confirmed" ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-200" : b.status === "Pending" ? "border-amber-400/30 bg-amber-400/10 text-amber-200" : "border-[var(--op-line-strong)] bg-white/5 text-white/60"}`}>{b.status}</span></td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-6">
          <div className="rounded-3xl border border-[var(--op-line-strong)] bg-white/[0.03] p-5 backdrop-blur-xl">
            <h2 className="mb-3 inline-flex items-center gap-2 text-sm font-medium"><MessageCircle className="h-4 w-4" />Inbox</h2>
            <div className="space-y-2">
              {[
                { name: "Meera K.", msg: "Available for destination shoot in Goa Feb 22?", time: "12m" },
                { name: "Kiran S.", msg: "Can you share the sangeet reel from Dev × Ananya?", time: "1h" },
                { name: "Ryzion Studio", msg: "Payout of ₹1.6L released — hits account tomorrow.", time: "3h" },
              ].map((m) => (
                <div key={m.name} className="flex items-start gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-3">
                  <div className="h-8 w-8 flex-shrink-0 rounded-full bg-gradient-to-br from-[var(--op-brand)] to-purple-500" />
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between text-xs"><span className="font-medium">{m.name}</span><span className="text-white/40">{m.time}</span></div>
                    <div className="mt-0.5 truncate text-[11px] text-white/60">{m.msg}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-[var(--op-line-strong)] bg-white/[0.03] p-5 backdrop-blur-xl">
            <h2 className="mb-3 inline-flex items-center gap-2 text-sm font-medium"><DollarSign className="h-4 w-4" />Next payout</h2>
            <div className="text-3xl font-semibold">₹1,60,000</div>
            <div className="mt-1 text-xs text-white/50">Dec 20 · from 3 bookings · via Razorpay</div>
            <div className="mt-4 space-y-2">
              {[["Aarav × Sneha · Milestone 2", "₹96,000"], ["Rohan × Priya · Advance", "₹54,000"], ["Ryzion referral fee", "₹10,000"]].map(([k, v]) => (
                <div key={k} className="flex justify-between text-[11px] text-white/70"><span>{k}</span><span>{v}</span></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
