import { useModuleRegistry } from "@/components/ryzion-app/modules";
import { createMiddleware } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type AppRole =
  | "superadmin"
  | "admin"
  | "owner"
  | "manager"
  | "staff"
  | "photographer"
  | "videographer"
  | "editor"
  | "freelancer"
  | "employee"
  | "finance"
  | "sales"
  | "marketing"
  | "support"
  | "client"
  | "guest";

export type Permission =
  | "manage_platform"       // platform superadmin only
  | "manage_subscriptions"  // superadmin, owner
  | "manage_billing"        // superadmin, owner, manager, finance
  | "manage_team"           // superadmin, owner, manager
  | "manage_users"          // superadmin, admin
  | "view_analytics"        // superadmin, admin, owner, manager, finance, marketing
  | "manage_crm"            // superadmin, owner, manager, sales
  | "view_crm"              // superadmin, owner, manager, staff, sales
  | "manage_projects"       // owner, manager, project_manager, staff
  | "view_projects"         // owner, manager, project_manager, staff, photographer, videographer, editor, freelancer, employee
  | "manage_gallery"        // owner, manager, photographer, videographer, editor, freelancer
  | "view_gallery"          // owner, manager, photographer, videographer, editor, freelancer, client, guest
  | "manage_invoices"       // owner, manager, finance, sales
  | "view_invoices"         // owner, manager, finance, sales, client
  | "manage_invitations"    // owner, manager, client
  | "rsvp_invitations"      // client, guest
  | "use_ai"                // all staff and client
  | "view_settings";        // all logged in roles

const ROLE_PERMISSIONS: Record<AppRole, Permission[]> = {
  superadmin: [
    "manage_platform",
    "manage_subscriptions",
    "manage_billing",
    "manage_team",
    "manage_users",
    "view_analytics",
    "manage_crm",
    "view_crm",
    "manage_projects",
    "view_projects",
    "manage_gallery",
    "view_gallery",
    "manage_invoices",
    "view_invoices",
    "manage_invitations",
    "rsvp_invitations",
    "use_ai",
    "view_settings",
  ],
  admin: [
    "manage_subscriptions",
    "manage_billing",
    "manage_team",
    "manage_users",
    "view_analytics",
    "manage_crm",
    "view_crm",
    "manage_projects",
    "view_projects",
    "manage_gallery",
    "view_gallery",
    "manage_invoices",
    "view_invoices",
    "manage_invitations",
    "rsvp_invitations",
    "use_ai",
    "view_settings",
  ],
  owner: [
    "manage_subscriptions",
    "manage_billing",
    "manage_team",
    "view_analytics",
    "manage_crm",
    "view_crm",
    "manage_projects",
    "view_projects",
    "manage_gallery",
    "view_gallery",
    "manage_invoices",
    "view_invoices",
    "manage_invitations",
    "rsvp_invitations",
    "use_ai",
    "view_settings",
  ],
  manager: [
    "manage_billing",
    "manage_team",
    "view_analytics",
    "manage_crm",
    "view_crm",
    "manage_projects",
    "view_projects",
    "manage_gallery",
    "view_gallery",
    "manage_invoices",
    "view_invoices",
    "manage_invitations",
    "rsvp_invitations",
    "use_ai",
    "view_settings",
  ],
  staff: [
    "view_crm",
    "manage_projects",
    "view_projects",
    "manage_gallery",
    "view_gallery",
    "view_invoices",
    "manage_invitations",
    "rsvp_invitations",
    "use_ai",
    "view_settings",
  ],
  photographer: [
    "view_projects",
    "manage_gallery",
    "view_gallery",
    "use_ai",
    "view_settings",
  ],
  videographer: [
    "view_projects",
    "manage_gallery",
    "view_gallery",
    "use_ai",
    "view_settings",
  ],
  editor: [
    "view_projects",
    "manage_gallery",
    "view_gallery",
    "use_ai",
    "view_settings",
  ],
  freelancer: [
    "view_projects",
    "manage_gallery",
    "view_gallery",
    "view_settings",
  ],
  employee: [
    "view_projects",
    "view_settings",
  ],
  finance: [
    "manage_billing",
    "view_analytics",
    "manage_invoices",
    "view_invoices",
    "view_settings",
  ],
  sales: [
    "manage_crm",
    "view_crm",
    "manage_invoices",
    "view_invoices",
    "view_settings",
  ],
  marketing: [
    "view_analytics",
    "view_settings",
  ],
  support: [
    "view_settings",
  ],
  client: [
    "view_gallery",
    "view_invoices",
    "manage_invitations",
    "rsvp_invitations",
    "use_ai",
    "view_settings",
  ],
  guest: [
    "rsvp_invitations",
    "view_gallery",
  ],
};

/**
 * Checks if a given role has the requested permission.
 */
export function hasPermission(role: AppRole | null | string, perm: Permission): boolean {
  if (!role) return false;
  const normalized = role.toLowerCase() as AppRole;
  const perms = ROLE_PERMISSIONS[normalized] ?? [];
  return perms.includes(perm);
}

/**
 * Frontend hook to check permissions.
 */
export function usePermission() {
  const { role } = useModuleRegistry();
  return {
    role,
    has: (perm: Permission) => hasPermission(role, perm),
  };
}

/**
 * React Permission Guard component.
 */
export function PermissionGuard({
  perm,
  fallback = null,
  children,
}: {
  perm: Permission;
  fallback?: React.ReactNode;
  children: React.ReactNode;
}) {
  const { has } = usePermission();
  return has(perm) ? <>{children}</> : <>{fallback}</>;
}

/**
 * Server Function authorization middleware.
 */
export function requirePermission(perm: Permission) {
  return createMiddleware({ type: 'function' })
    .middleware([requireSupabaseAuth])
    .server(async ({ context, next }) => {
      const { supabase, userId } = context;
      const { data: userRoles } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userId);
      
      const userRole = userRoles?.[0]?.role ?? "guest";
      if (!hasPermission(userRole, perm)) {
        throw new Response("Forbidden: Insufficient permissions", { status: 403 });
      }
      
      return next({
        context: {
          ...context,
          userRole,
        }
      });
    });
}
