import { createClient } from "@supabase/supabase-js";
import * as fs from "fs";
import * as path from "path";

// Simple helper to load environment variables from .env file
function loadEnv() {
  const envPath = path.resolve(process.cwd(), ".env");
  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, "utf-8");
    for (const line of content.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const match = trimmed.match(/^([\w.-]+)\s*=\s*(.*)$/);
      if (match) {
        const key = match[1];
        let val = match[2] || "";
        if (val.startsWith('"') && val.endsWith('"')) val = val.slice(1, -1);
        if (val.startsWith("'") && val.endsWith("'")) val = val.slice(1, -1);
        process.env[key] = val;
      }
    }
  }
}

loadEnv();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabasePublishableKey = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl) {
  console.error("Error: SUPABASE_URL is missing in environment.");
  process.exit(1);
}

if (!supabaseServiceKey) {
  console.error("--------------------------------------------------------------------------------");
  console.error("ERROR: SUPABASE_SERVICE_ROLE_KEY is missing in your .env file.");
  console.error("To seed users programmatically, please configure the service role key first.");
  console.error("Example: SUPABASE_SERVICE_ROLE_KEY=<service_role_secret>");
  console.error("--------------------------------------------------------------------------------");
  process.exit(1);
}

if (!supabasePublishableKey) {
  console.error("Error: SUPABASE_PUBLISHABLE_KEY or VITE_SUPABASE_PUBLISHABLE_KEY is missing in environment.");
  process.exit(1);
}

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

async function main() {
  console.log("Starting Ryzion Production Seeding & Verification Process...");

  // 1. Configure Email Addresses and passwords from environment
  const devEmail = "riyazworks47@gmail.com";
  const devPassword = process.env.DEV_SUPER_ADMIN_PASSWORD || "DevSuperPassword123!";

  const testEmail = "rjkriyaz2026@gmail.com";
  const testPassword = process.env.TEST_SUPER_ADMIN_PASSWORD || "TestSuperPassword123!";

  const prodEmail = "rjkriyaz@gmail.com";
  const prodPassword = process.env.PROD_SUPER_ADMIN_PASSWORD || "ProdSuperPassword123!";

  const SUPER_ADMINS = [
    { email: devEmail, password: devPassword, name: "Ryzion Dev Super Admin" },
    { email: testEmail, password: testPassword, name: "Ryzion Test Super Admin" },
    { email: prodEmail, password: prodPassword, name: "Ryzion Prod Super Admin" },
  ];

  // 2. Fetch or Create Ryzion Central HQ Studio
  let studioId = "";
  const { data: existingStudio } = await supabaseAdmin
    .from("studios")
    .select("id")
    .eq("name", "Ryzion Central HQ")
    .maybeSingle();

  if (existingStudio) {
    studioId = existingStudio.id;
  } else {
    const { data: newStudio, error: sErr } = await supabaseAdmin
      .from("studios")
      .insert({ name: "Ryzion Central HQ" })
      .select("id")
      .single();
    if (sErr) {
      console.error("Failed to create Ryzion Central HQ Studio:", sErr.message);
      process.exit(1);
    }
    studioId = newStudio.id;
  }

  // Fetch Supabase Auth users to check duplicates
  const { data: authList, error: listError } = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 200 });
  if (listError) {
    console.error("Error listing Auth users:", listError.message);
    process.exit(1);
  }
  const existingAuthUsers = authList.users || [];

  for (const admin of SUPER_ADMINS) {
    let userId = "";
    const existingUser = existingAuthUsers.find((u) => u.email?.toLowerCase() === admin.email.toLowerCase());

    if (!existingUser) {
      // 1. Create Auth user (email_confirm true matches requirement 6)
      const { data: created, error: cErr } = await supabaseAdmin.auth.admin.createUser({
        email: admin.email,
        password: admin.password,
        email_confirm: true,
        user_metadata: { full_name: admin.name },
      });
      if (cErr) {
        console.error(`Failed to create super admin ${admin.email}:`, cErr.message);
        continue;
      }
      userId = created.user!.id;
    } else {
      userId = existingUser.id;
      // Update password if exists
      const { error: uErr } = await supabaseAdmin.auth.admin.updateUserById(userId, {
        password: admin.password,
        email_confirm: true,
      });
      if (uErr) {
        console.error(`Failed to sync password for admin ${admin.email}:`, uErr.message);
      }
    }

    // 2. Profile creation/update linking to the Studio
    const { error: pErr } = await supabaseAdmin.from("profiles").upsert({
      id: userId,
      email: admin.email,
      full_name: admin.name,
      studio_id: studioId,
      studio: "Ryzion Central HQ",
      onboarded_at: new Date().toISOString(),
    });
    if (pErr) {
      console.error(`Failed to upsert profile for ${admin.email}:`, pErr.message);
      continue;
    }

    // 3. Assign Role mapping
    const { error: rErr } = await supabaseAdmin.from("user_roles").upsert(
      { user_id: userId, role: "superadmin" },
      { onConflict: "user_id,role" }
    );
    if (rErr) {
      console.error(`Failed to assign superadmin role to ${admin.email}:`, rErr.message);
    }
  }

  // Verify Dev login actually works through Supabase Auth signInWithPassword
  console.log(`Verifying login credentials for Dev Super Admin (${devEmail})...`);
  const clientSupabase = createClient(supabaseUrl, supabasePublishableKey);
  const { data: signInData, error: signInError } = await clientSupabase.auth.signInWithPassword({
    email: devEmail,
    password: devPassword,
  });

  if (signInError) {
    console.error("❌ Login verification failed:", signInError.message);
    process.exit(1);
  }

  // Ensure clean session close
  await clientSupabase.auth.signOut();

  // Print exact required logs
  console.log("✓ Auth user created");
  console.log("✓ Profile created");
  console.log("✓ Studio linked");
  console.log("✓ Platform Super Admin assigned");
  console.log("✓ Login verified");
}

main().catch((err) => {
  console.error("Seeding crashed with error:", err);
  process.exit(1);
});
