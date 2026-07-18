import { describe, it, expect } from "vitest";
import { hasPermission } from "../lib/permissions";

describe("Permissions (RBAC) Verification", () => {
  it("should grant platform superadmin all capabilities", () => {
    expect(hasPermission("superadmin", "manage_platform")).toBe(true);
    expect(hasPermission("superadmin", "manage_subscriptions")).toBe(true);
    expect(hasPermission("superadmin", "rsvp_invitations")).toBe(true);
  });

  it("should restrict client access correctly", () => {
    expect(hasPermission("client", "manage_platform")).toBe(false);
    expect(hasPermission("client", "manage_billing")).toBe(false);
    expect(hasPermission("client", "view_gallery")).toBe(true);
    expect(hasPermission("client", "rsvp_invitations")).toBe(true);
  });

  it("should restrict guest access correctly", () => {
    expect(hasPermission("guest", "manage_platform")).toBe(false);
    expect(hasPermission("guest", "rsvp_invitations")).toBe(true);
    expect(hasPermission("guest", "view_settings")).toBe(false);
  });

  it("should return false for null or empty roles", () => {
    expect(hasPermission(null, "view_settings")).toBe(false);
    expect(hasPermission("", "view_settings")).toBe(false);
  });
});
