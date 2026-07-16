import { createFileRoute } from "@tanstack/react-router";

const DEMO_PASSWORD = "Ryzion@2026";

const USERS: Array<{ email: string; full_name: string; role: "superadmin" | "admin" | "staff" | "photographer" | "client" | "vendor"; studio: string }> = [
  { email: "superadmin@ryzion.app", full_name: "Root Superadmin", role: "superadmin", studio: "Ryzion HQ" },
  { email: "admin@ryzion.app", full_name: "Aarav Menon", role: "admin", studio: "Studio Kalki" },
  { email: "staff@ryzion.app", full_name: "Priya Sharma", role: "staff", studio: "Studio Kalki" },
  { email: "photographer@ryzion.app", full_name: "Rohan Verma", role: "photographer", studio: "Studio Kalki" },
  { email: "client@ryzion.app", full_name: "Neha & Arjun", role: "client", studio: "Client Portal" },
  { email: "vendor@ryzion.app", full_name: "Bloom & Co Florals", role: "vendor", studio: "Marketplace" },
];

export const Route = createFileRoute("/api/public/seed-demo")({
  server: {
    handlers: {
      GET: async () => handle(),
      POST: async () => handle(),
    },
  },
});

async function handle() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const results: Array<{ email: string; role: string; status: string }> = [];

  for (const u of USERS) {
    // Look for existing user
    const { data: list } = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 200 });
    let existing = list?.users?.find((x) => x.email?.toLowerCase() === u.email);

    if (!existing) {
      const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
        email: u.email,
        password: DEMO_PASSWORD,
        email_confirm: true,
        user_metadata: { full_name: u.full_name },
      });
      if (error) {
        results.push({ email: u.email, role: u.role, status: `error: ${error.message}` });
        continue;
      }
      existing = created.user!;
    }

    // Ensure profile
    await supabaseAdmin.from("profiles").upsert({
      id: existing.id,
      email: u.email,
      full_name: u.full_name,
      studio: u.studio,
    });

    // Ensure role
    await supabaseAdmin.from("user_roles").upsert(
      { user_id: existing.id, role: u.role },
      { onConflict: "user_id,role" },
    );

    results.push({ email: u.email, role: u.role, status: "ready" });
  }

  return new Response(
    JSON.stringify({ password: DEMO_PASSWORD, users: results }, null, 2),
    { headers: { "content-type": "application/json" } },
  );
}
