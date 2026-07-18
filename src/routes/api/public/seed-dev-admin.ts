import { createFileRoute } from "@tanstack/react-router";
import { seedDevSuperAdmin } from "@/lib/admin-users.functions";

/**
 * Public bootstrap endpoint for the FIRST-EVER super admin.
 * - Reads credentials from server env vars (DEV_SUPER_ADMIN_EMAIL / _PASSWORD).
 * - Refuses in production (guarded inside seedDevSuperAdmin).
 * - Idempotent.
 * POST /api/public/seed-dev-admin
 */
export const Route = createFileRoute("/api/public/seed-dev-admin")({
  server: {
    handlers: {
      POST: async () => {
        const result = await seedDevSuperAdmin();
        return Response.json(result);
      },
    },
  },
});
