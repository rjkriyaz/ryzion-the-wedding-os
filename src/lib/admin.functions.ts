import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

async function requireSuperAdmin(supabase: any, userId: string) {
  const { data: roleData, error } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "superadmin")
    .maybeSingle();

  if (error || !roleData) {
    throw new Response("Forbidden: Platform Super Admin role required", { status: 403 });
  }
}

// ────────────────────────────────────────────────────────────── RAW HANDLERS (for Unit Testing)

export const adminCreateUserHandler = async ({ data, context }: { data: any, context: any }) => {
  const { supabase, userId } = context;
  await requireSuperAdmin(supabase, userId);

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  // 1. Create Supabase Auth account (which automatically hashes the password)
  const { data: created, error: cErr } = await supabaseAdmin.auth.admin.createUser({
    email: data.email,
    password: data.password,
    email_confirm: true,
    user_metadata: { full_name: `${data.first_name} ${data.last_name}` },
  });
  if (cErr) throw new Response(cErr.message, { status: 400 });

  const newUserId = created.user!.id;

  // 2. Create Profile
  const { error: pErr } = await supabaseAdmin.from("profiles").insert({
    id: newUserId,
    email: data.email,
    full_name: `${data.first_name} ${data.last_name}`,
    phone: data.phone || null,
    studio_id: data.studio_id || null,
    avatar_url: data.avatar_url || null,
    preferences: {
      department: data.department || "",
      status: data.status || "active",
      language: data.language || "en",
      timezone: data.timezone || "UTC",
      notes: data.notes || "",
    },
    onboarded_at: new Date().toISOString(),
  });
  if (pErr) {
    // Rollback auth creation to keep clean state
    await supabaseAdmin.auth.admin.deleteUser(newUserId);
    throw new Response(pErr.message, { status: 400 });
  }

  // 3. Assign Role
  const { error: rErr } = await supabaseAdmin.from("user_roles").insert({
    user_id: newUserId,
    role: data.role,
  });
  if (rErr) {
    // Rollback
    await supabaseAdmin.auth.admin.deleteUser(newUserId);
    throw new Response(rErr.message, { status: 400 });
  }

  return { id: newUserId, success: true };
};

export const adminUpdateUserHandler = async ({ data, context }: { data: any, context: any }) => {
  const { supabase, userId } = context;
  await requireSuperAdmin(supabase, userId);

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  // Fetch existing profile to preserve old preferences
  const { data: profile } = await supabaseAdmin
    .from("profiles")
    .select("full_name, preferences")
    .eq("id", data.userId)
    .single();

  const existingPrefs = (profile?.preferences as Record<string, any>) || {};

  const updatedPrefs = {
    ...existingPrefs,
    ...(data.department !== undefined ? { department: data.department } : {}),
    ...(data.status !== undefined ? { status: data.status } : {}),
    ...(data.language !== undefined ? { language: data.language } : {}),
    ...(data.timezone !== undefined ? { timezone: data.timezone } : {}),
    ...(data.notes !== undefined ? { notes: data.notes } : {}),
  };

  const patch: Record<string, any> = {};
  if (data.first_name || data.last_name) {
    const parts = (profile?.full_name || "").split(" ");
    const fname = data.first_name || parts[0] || "";
    const lname = data.last_name || parts.slice(1).join(" ") || "";
    patch.full_name = `${fname} ${lname}`.trim();
  }
  if (data.phone !== undefined) patch.phone = data.phone;
  if (data.studio_id !== undefined) patch.studio_id = data.studio_id;
  patch.preferences = updatedPrefs;

  const { error: pErr } = await supabaseAdmin.from("profiles").update(patch).eq("id", data.userId);
  if (pErr) throw new Response(pErr.message, { status: 400 });

  if (data.role) {
    const { error: rErr } = await supabaseAdmin
      .from("user_roles")
      .update({ role: data.role })
      .eq("user_id", data.userId);
    if (rErr) throw new Response(rErr.message, { status: 400 });
  }

  return { success: true };
};

export const adminResetPasswordHandler = async ({ data, context }: { data: any, context: any }) => {
  const { supabase, userId } = context;
  await requireSuperAdmin(supabase, userId);

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin.auth.admin.updateUserById(data.userId, {
    password: data.password,
  });
  if (error) throw new Response(error.message, { status: 400 });

  return { success: true };
};

export const adminForceLogoutHandler = async ({ data, context }: { data: any, context: any }) => {
  const { supabase, userId } = context;
  await requireSuperAdmin(supabase, userId);

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin.auth.admin.signOut(data.userId, "global");
  if (error) throw new Response(error.message, { status: 400 });

  return { success: true };
};

export const adminSoftDeleteUserHandler = async ({ data, context }: { data: any, context: any }) => {
  const { supabase, userId } = context;
  await requireSuperAdmin(supabase, userId);

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin
    .from("profiles")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", data.userId);
  if (error) throw new Response(error.message, { status: 400 });

  return { success: true };
};

export const adminRestoreUserHandler = async ({ data, context }: { data: any, context: any }) => {
  const { supabase, userId } = context;
  await requireSuperAdmin(supabase, userId);

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin
    .from("profiles")
    .update({ deleted_at: null })
    .eq("id", data.userId);
  if (error) throw new Response(error.message, { status: 400 });

  return { success: true };
};

export const adminGenerateDemoUsersHandler = async ({ context }: { context: any }) => {
  const { supabase, userId } = context;
  await requireSuperAdmin(supabase, userId);

  if (process.env.VITE_APP_ENV !== "development") {
    throw new Response("Demo user generation is only allowed in development mode", { status: 403 });
  }

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  // Fetch or create Ryzion Demo Studio
  let studioId = "";
  const { data: existingStudio } = await supabaseAdmin
    .from("studios")
    .select("id")
    .eq("name", "Ryzion Demo Studio")
    .maybeSingle();

  if (existingStudio) {
    studioId = existingStudio.id;
  } else {
    const { data: newStudio } = await supabaseAdmin
      .from("studios")
      .insert({ name: "Ryzion Demo Studio" })
      .select("id")
      .single();
    studioId = newStudio!.id;
  }

  const DEMO_USERS = [
    { email: "owner@ryzion.com", password: "OwnerPassword123!", name: "Alice Owner", role: "admin" },
    { email: "manager@ryzion.com", password: "ManagerPassword123!", name: "Bob Manager", role: "admin" },
    { email: "photographer@ryzion.com", password: "PhotoPassword123!", name: "Charlie Photo", role: "photographer" },
    { email: "videographer@ryzion.com", password: "VideoPassword123!", name: "David Video", role: "staff" },
    { email: "editor@ryzion.com", password: "EditorPassword123!", name: "Emma Editor", role: "staff" },
    { email: "freelancer@ryzion.com", password: "FreePassword123!", name: "Frank Free", role: "staff" },
    { email: "finance@ryzion.com", password: "FinancePassword123!", name: "Grace Finance", role: "staff" },
    { email: "sales@ryzion.com", password: "SalesPassword123!", name: "Henry Sales", role: "staff" },
    { email: "client@ryzion.com", password: "ClientPassword123!", name: "Asha & Rohan", role: "client" },
    { email: "guest@ryzion.com", password: "GuestPassword123!", name: "Sam Guest", role: "vendor" },
  ];

  const results = [];
  const { data: authList } = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 100 });
  const existingAuthUsers = authList?.users || [];

  for (const demo of DEMO_USERS) {
    const existing = existingAuthUsers.find((u) => u.email?.toLowerCase() === demo.email.toLowerCase());
    let dUserId = "";

    if (!existing) {
      const { data: created, error: cErr } = await supabaseAdmin.auth.admin.createUser({
        email: demo.email,
        password: demo.password,
        email_confirm: true,
        user_metadata: { full_name: demo.name },
      });
      if (cErr) continue;
      dUserId = created.user!.id;
    } else {
      dUserId = existing.id;
    }

    await supabaseAdmin.from("profiles").upsert({
      id: dUserId,
      email: demo.email,
      full_name: demo.name,
      studio_id: studioId,
      studio: "Ryzion Demo Studio",
      onboarded_at: new Date().toISOString(),
    });

    await supabaseAdmin.from("user_roles").upsert(
      { user_id: dUserId, role: demo.role },
      { onConflict: "user_id,role" }
    );
    results.push(demo.email);
  }

  return { success: true, seeded: results };
};

// ────────────────────────────────────────────────────────────── SERVER FUNCTIONS (for client calls)

export const adminCreateUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({
      email: z.string().email(),
      password: z.string().min(6),
      first_name: z.string().min(1),
      last_name: z.string().min(1),
      phone: z.string().optional().nullable(),
      role: z.string().default("staff"),
      department: z.string().optional().nullable(),
      studio_id: z.string().uuid().optional().nullable(),
      status: z.string().default("active"),
      language: z.string().default("en"),
      timezone: z.string().default("UTC"),
      avatar_url: z.string().optional().nullable(),
      notes: z.string().optional().nullable(),
    }).parse(d)
  )
  .handler(adminCreateUserHandler);

export const adminUpdateUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({
      userId: z.string().uuid(),
      first_name: z.string().min(1).optional(),
      last_name: z.string().min(1).optional(),
      phone: z.string().optional().nullable(),
      role: z.string().optional(),
      department: z.string().optional().nullable(),
      studio_id: z.string().uuid().optional().nullable(),
      status: z.string().optional(),
      language: z.string().optional(),
      timezone: z.string().optional(),
      notes: z.string().optional().nullable(),
    }).parse(d)
  )
  .handler(adminUpdateUserHandler);

export const adminResetPassword = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({
      userId: z.string().uuid(),
      password: z.string().min(6),
    }).parse(d)
  )
  .handler(adminResetPasswordHandler);

export const adminForceLogout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ userId: z.string().uuid() }).parse(d))
  .handler(adminForceLogoutHandler);

export const adminSoftDeleteUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ userId: z.string().uuid() }).parse(d))
  .handler(adminSoftDeleteUserHandler);

export const adminRestoreUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ userId: z.string().uuid() }).parse(d))
  .handler(adminRestoreUserHandler);

export const adminGenerateDemoUsers = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(adminGenerateDemoUsersHandler);
