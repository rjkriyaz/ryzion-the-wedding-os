import { Layout } from "./shell";
import { PreviewBanner } from "./preview-banner";
import { User, Building2, Bell, Shield, CreditCard, Palette, Plug, Users2, Key, Globe } from "lucide-react";
import { useState } from "react";

const groups = [
  { icon: User, label: "Account", desc: "Profile, email, password, 2FA" },
  { icon: Building2, label: "Studio", desc: "Business info, logo, brand tokens" },
  { icon: Users2, label: "Team & roles", desc: "Members, roles, permissions" },
  { icon: Bell, label: "Notifications", desc: "Email, WhatsApp, push, digest" },
  { icon: CreditCard, label: "Billing & plan", desc: "Ryzion subscription, invoices" },
  { icon: Plug, label: "Integrations", desc: "Razorpay, Cloudinary, WhatsApp, Zoom" },
  { icon: Shield, label: "Security", desc: "SSO, IP allowlist, session logs" },
  { icon: Palette, label: "Appearance", desc: "Theme, density, accent color" },
  { icon: Globe, label: "Localization", desc: "Language, currency, timezone" },
  { icon: Key, label: "API & webhooks", desc: "Programmatic access" },
];

export function SettingsPage() {
  const [active, setActive] = useState(0);
  return (
    <Layout activePath="/app/settings" breadcrumb={["Studio", "Settings"]}>
      
      <PreviewBanner />
<div className="mb-8">
        <h1 className="text-4xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-2 text-sm text-white/50">Manage your studio, team and workspace preferences</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <nav className="space-y-1">
          {groups.map((g, i) => (
            <button key={g.label} onClick={() => setActive(i)}
              className={`flex w-full items-start gap-3 rounded-2xl border p-3 text-left transition ${active === i ? "border-[var(--op-brand)]/40 bg-[var(--op-brand)]/8" : "border-white/5 bg-white/[0.02] hover:border-[var(--op-line-strong)] hover:bg-white/[0.04]"}`}>
              <g.icon className={`mt-0.5 h-4 w-4 ${active === i ? "text-[#a8bcff]" : "text-white/50"}`} />
              <div>
                <div className="text-sm font-medium">{g.label}</div>
                <div className="mt-0.5 text-[11px] text-white/40">{g.desc}</div>
              </div>
            </button>
          ))}
        </nav>

        <div className="space-y-6">
          <div className="rounded-3xl border border-[var(--op-line-strong)] bg-white/[0.03] p-6 backdrop-blur-xl">
            <div className="mb-6 flex items-center gap-4">
              <div className="relative h-16 w-16 rounded-2xl bg-gradient-to-br from-[var(--op-brand)] to-purple-500 text-lg font-semibold text-white grid place-items-center">K</div>
              <div>
                <div className="text-lg font-medium">Kriya Studios</div>
                <div className="text-xs text-white/50">kriya@ryzion.co · Enterprise plan</div>
              </div>
              <button className="ml-auto rounded-xl border border-[var(--op-line-strong)] bg-white/5 px-3 py-2 text-xs">Change logo</button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {[
                ["Legal name", "Kriya Studios Pvt Ltd"],
                ["GSTIN", "33ABCDE1234F1Z5"],
                ["Owner email", "ravi@kriya.co"],
                ["Phone", "+91 98765 43210"],
                ["Address", "12, ECR Road, Chennai 600041"],
                ["Website", "kriyastudios.com"],
              ].map(([k, v]) => (
                <label key={k} className="block">
                  <span className="text-[11px] text-white/50">{k}</span>
                  <input defaultValue={v} className="mt-1 w-full rounded-xl border border-[var(--op-line-strong)] bg-white/[0.02] px-3 py-2 text-sm outline-none focus:border-[var(--op-brand)]/50" />
                </label>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-[var(--op-line-strong)] bg-white/[0.03] p-6 backdrop-blur-xl">
            <h2 className="mb-4 text-sm font-medium">Preferences</h2>
            <div className="space-y-2 text-sm">
              {[["Two-factor auth", "Required for admins", true], ["Client portal branding", "Show studio logo", true], ["Auto-invoicing", "Generate on milestone", true], ["Public marketplace listing", "Discoverable by couples", false], ["AI Copilot", "Enabled for all seats", true]].map(([k, d, on]: any) => (
                <div key={k} className="flex items-center justify-between rounded-2xl border border-white/5 bg-white/[0.02] p-4">
                  <div><div>{k}</div><div className="text-[11px] text-white/40">{d}</div></div>
                  <span className={`relative h-5 w-9 rounded-full ${on ? "bg-emerald-400" : "bg-white/10"}`}>
                    <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition ${on ? "left-4" : "left-0.5"}`} />
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-[var(--op-line-strong)] bg-white/[0.03] p-6 backdrop-blur-xl">
            <h2 className="mb-4 text-sm font-medium">Danger zone</h2>
            <div className="space-y-2">
              <div className="flex items-center justify-between rounded-2xl border border-rose-400/20 bg-rose-400/5 p-4">
                <div><div className="text-sm">Transfer ownership</div><div className="text-[11px] text-white/40">Assign this studio to another admin</div></div>
                <button className="rounded-lg border border-rose-400/30 bg-rose-400/10 px-3 py-1.5 text-xs text-rose-200">Transfer</button>
              </div>
              <div className="flex items-center justify-between rounded-2xl border border-rose-400/20 bg-rose-400/5 p-4">
                <div><div className="text-sm">Delete studio</div><div className="text-[11px] text-white/40">Permanent · all data removed after 30 days</div></div>
                <button className="rounded-lg border border-rose-400/30 bg-rose-400/10 px-3 py-1.5 text-xs text-rose-200">Delete</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
