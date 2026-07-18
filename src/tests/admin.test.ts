import { describe, it, expect, vi } from "vitest";

// Mock supabaseAdmin
vi.mock("../integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    auth: {
      admin: {
        createUser: async (params: any) => {
          return {
            data: {
              user: {
                id: "new-user-uuid",
                email: params.email,
                user_metadata: params.user_metadata,
              },
            },
            error: null,
          };
        },
        updateUserById: async (id: string, params: any) => {
          return { data: { id }, error: null };
        },
        signOut: async (id: string, scope: string) => {
          return { error: null };
        },
        deleteUser: async (id: string) => {
          return { error: null };
        },
      },
    },
    from: () => ({
      insert: async () => ({ error: null }),
      update: () => ({
        eq: () => ({ error: null }),
      }),
      upsert: async () => ({ error: null }),
    }),
  },
}));

const mockContext = {
  supabase: {
    from: () => ({
      select: () => ({
        eq: () => ({
          eq: () => ({
            maybeSingle: async () => ({
              data: { role: "superadmin" },
              error: null,
            }),
          }),
        }),
      }),
    }),
  },
  userId: "mock-admin-id",
  claims: {},
};

describe("Super Admin User Management Actions", () => {
  it("should successfully trigger adminCreateUserHandler and assign metadata", async () => {
    const { adminCreateUserHandler } = await import("../lib/admin.functions");
    
    // Call the raw handler directly bypassing TanStack Start framework wrapper
    const res = await adminCreateUserHandler({
      data: {
        email: "staff.test@ryzion.com",
        password: "StaffPassword123!",
        first_name: "Test",
        last_name: "Staff",
        phone: "+919999999999",
        role: "staff",
        department: "Post-Production",
        studio_id: "77777777-7777-7777-7777-777777777777",
        status: "active",
        language: "en",
        timezone: "UTC",
        notes: "Test notes",
        avatar_url: null,
      },
      context: mockContext,
    });

    expect(res).toBeDefined();
    expect(res.success).toBe(true);
    expect(res.id).toBe("new-user-uuid");
  });

  it("should trigger force signOut session termination handler", async () => {
    const { adminForceLogoutHandler } = await import("../lib/admin.functions");
    const res = await adminForceLogoutHandler({
      data: { userId: "new-user-uuid" },
      context: mockContext,
    });
    expect(res.success).toBe(true);
  });

  it("should successfully trigger adminSoftDeleteUserHandler", async () => {
    const { adminSoftDeleteUserHandler } = await import("../lib/admin.functions");
    const res = await adminSoftDeleteUserHandler({
      data: { userId: "new-user-uuid" },
      context: mockContext,
    });
    expect(res.success).toBe(true);
  });
});
