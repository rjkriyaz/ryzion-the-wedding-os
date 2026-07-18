import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/* ─────────── helpers ─────────── */

async function assertSuperAdmin(context: {
  supabase: { rpc: (name: string, args: Record<string, unknown>) => Promise<{ data: unknown; error: unknown }> };
  userId: string;
}) {
  const { data, error } = await context.supabase.rpc("has_role", {
    _user_id: context.userId,
    _role: "superadmin",
  });
  if (error) throw new Error("Role check failed");
  if (!data) throw new Error("Forbidden — superadmin only");
}

function isProd() {
  return (process.env.VITE_APP_ENV ?? process.env.APP_ENV ?? "development") === "production";
}

/* ─────────── seed dev super admin (idempotent, env-driven) ─────────── */

export const seedDevSuperAdmin = createServerFn({ method: "POST" }).handler(async () => {
  if (isProd()) return { ok: false, reason: "Refusing to seed in production" };

  const email = process.env.DEV_SUPER_ADMIN_EMAIL;
  const password = process.env.DEV_SUPER_ADMIN_PASSWORD;
  if (!email || !password) {
    return { ok: false, reason: "DEV_SUPER_ADMIN_EMAIL/PASSWORD not set" };
  }

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  // Find existing user
  const { data: existing } = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 200 });
  const found = existing?.users?.find((u) => (u.email ?? "").toLowerCase() === email.toLowerCase());

  let userId: string;
  let created = false;
  if (found) {
    userId = found.id;
    // Update password so the env is the source of truth
    await supabaseAdmin.auth.admin.updateUserById(userId, { password, email_confirm: true });
  } else {
    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: "Platform Super Admin" },
    });
    if (error || !data.user) return { ok: false, reason: error?.message ?? "createUser failed" };
    userId = data.user.id;
    created = true;
  }

  // Ensure profile row (handle_new_user should have made it; be defensive)
  await supabaseAdmin
    .from("profiles")
    .upsert({ id: userId, email, full_name: "Platform Super Admin", status: "active" }, { onConflict: "id" });

  // Ensure superadmin role
  await supabaseAdmin
    .from("user_roles")
    .upsert({ user_id: userId, role: "superadmin" }, { onConflict: "user_id,role" });

  return { ok: true, created, email, userId };
});

/* ─────────── list users (superadmin only) ─────────── */

export const adminListUsers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertSuperAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const [{ data: profiles }, { data: roles }, { data: authList }] = await Promise.all([
      supabaseAdmin.from("profiles").select("*").order("created_at", { ascending: false }),
      supabaseAdmin.from("user_roles").select("user_id,role"),
      supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 200 }),
    ]);

    const roleMap = new Map<string, string>();
    (roles ?? []).forEach((r: { user_id: string; role: string }) => roleMap.set(r.user_id, r.role));

    const authMap = new Map<string, { banned_until: string | null; last_sign_in_at: string | null }>();
    (authList?.users ?? []).forEach((u) =>
      authMap.set(u.id, {
        banned_until: (u as unknown as { banned_until?: string | null }).banned_until ?? null,
        last_sign_in_at: u.last_sign_in_at ?? null,
      }),
    );

    return (profiles ?? []).map((p: Record<string, unknown>) => ({
      ...p,
      role: roleMap.get(p.id as string) ?? "member",
      banned_until: authMap.get(p.id as string)?.banned_until ?? null,
      last_sign_in_at: authMap.get(p.id as string)?.last_sign_in_at ?? null,
    }));
  });

/* ─────────── create user ─────────── */

type CreateUserInput = {
  email: string;
  password: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  role?: "superadmin" | "admin" | "moderator" | "user";
  studio?: string;
  language?: string;
  timezone?: string;
  avatar_url?: string;
  notes?: string;
};

export const adminCreateUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: CreateUserInput) => {
    if (!data.email || !data.password) throw new Error("Email and password required");
    if (data.password.length < 8) throw new Error("Password must be at least 8 chars");
    return data;
  })
  .handler(async ({ data, context }) => {
    await assertSuperAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const full_name = [data.first_name, data.last_name].filter(Boolean).join(" ").trim() || data.email;

    const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
      email: data.email,
      password: data.password,
      email_confirm: true,
      phone: data.phone || undefined,
      user_metadata: { full_name, first_name: data.first_name, last_name: data.last_name },
    });
    if (error || !created.user) throw new Error(error?.message ?? "createUser failed");
    const userId = created.user.id;

    await supabaseAdmin.from("profiles").upsert(
      {
        id: userId,
        email: data.email,
        full_name,
        studio: data.studio ?? null,
        language: data.language ?? null,
        timezone: data.timezone ?? null,
        avatar_url: data.avatar_url ?? null,
        notes: data.notes ?? null,
        status: "active",
      },
      { onConflict: "id" },
    );

    await supabaseAdmin
      .from("user_roles")
      .upsert({ user_id: userId, role: data.role ?? "user" }, { onConflict: "user_id,role" });

    return { ok: true, userId };
  });

/* ─────────── invite user (magic link) ─────────── */

export const adminInviteUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { email: string; role?: string }) => {
    if (!data.email) throw new Error("Email required");
    return data;
  })
  .handler(async ({ data, context }) => {
    await assertSuperAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: inv, error } = await supabaseAdmin.auth.admin.inviteUserByEmail(data.email);
    if (error) throw new Error(error.message);
    if (data.role && inv.user) {
      await supabaseAdmin
        .from("user_roles")
        .upsert({ user_id: inv.user.id, role: data.role }, { onConflict: "user_id,role" });
    }
    return { ok: true };
  });

/* ─────────── suspend / unsuspend ─────────── */

export const adminSuspendUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { userId: string }) => data)
  .handler(async ({ data, context }) => {
    await assertSuperAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.auth.admin.updateUserById(data.userId, {
      ban_duration: "876000h",
    } as unknown as Parameters<typeof supabaseAdmin.auth.admin.updateUserById>[1]);
    await supabaseAdmin.from("profiles").update({ status: "suspended" }).eq("id", data.userId);
    return { ok: true };
  });

export const adminUnsuspendUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { userId: string }) => data)
  .handler(async ({ data, context }) => {
    await assertSuperAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.auth.admin.updateUserById(data.userId, {
      ban_duration: "none",
    } as unknown as Parameters<typeof supabaseAdmin.auth.admin.updateUserById>[1]);
    await supabaseAdmin.from("profiles").update({ status: "active", deleted_at: null }).eq("id", data.userId);
    return { ok: true };
  });

/* ─────────── reset password (send recovery email) ─────────── */

export const adminResetPassword = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { email: string }) => data)
  .handler(async ({ data, context }) => {
    await assertSuperAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.auth.admin.generateLink({
      type: "recovery",
      email: data.email,
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/* ─────────── change role ─────────── */

export const adminSetRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { userId: string; role: "superadmin" | "admin" | "moderator" | "user" }) => data)
  .handler(async ({ data, context }) => {
    await assertSuperAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.from("user_roles").delete().eq("user_id", data.userId);
    await supabaseAdmin.from("user_roles").insert({ user_id: data.userId, role: data.role });
    return { ok: true };
  });

/* ─────────── soft delete / restore ─────────── */

export const adminSoftDeleteUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { userId: string }) => data)
  .handler(async ({ data, context }) => {
    await assertSuperAdmin(context);
    if (data.userId === context.userId) throw new Error("Cannot delete yourself");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.auth.admin.updateUserById(data.userId, {
      ban_duration: "876000h",
    } as unknown as Parameters<typeof supabaseAdmin.auth.admin.updateUserById>[1]);
    await supabaseAdmin
      .from("profiles")
      .update({ status: "deleted", deleted_at: new Date().toISOString() })
      .eq("id", data.userId);
    return { ok: true };
  });

export const adminRestoreUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { userId: string }) => data)
  .handler(async ({ data, context }) => {
    await assertSuperAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.auth.admin.updateUserById(data.userId, {
      ban_duration: "none",
    } as unknown as Parameters<typeof supabaseAdmin.auth.admin.updateUserById>[1]);
    await supabaseAdmin
      .from("profiles")
      .update({ status: "active", deleted_at: null })
      .eq("id", data.userId);
    return { ok: true };
  });

/* ─────────── force logout ─────────── */

export const adminForceLogout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { userId: string }) => data)
  .handler(async ({ data, context }) => {
    await assertSuperAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.auth.admin.signOut(data.userId);
    return { ok: true };
  });
