import { describe, it, expect, vi, beforeAll } from "vitest";
import { getStorageProviderForBucket, S3StorageProvider, SupabaseStorageProvider, LocalStorageProvider } from "../lib/storage-provider";

// Mock supabase client
vi.mock("../integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    from: () => ({
      select: () => ({
        or: () => ({
          maybeSingle: async () => {
            // Mock matching a row
            return {
              data: {
                id: "r2-bucket-id",
                code: "r2-hot",
                provider: "r2",
              },
            };
          },
        }),
      }),
    }),
  },
}));

describe("Storage Provider Abstraction Factory", () => {
  beforeAll(() => {
    process.env.R2_ENDPOINT = "https://mock.r2.endpoint";
    process.env.R2_ACCESS_KEY_ID = "mock-access-key";
    process.env.R2_SECRET_ACCESS_KEY = "mock-secret-key";
  });

  it("should resolve S3StorageProvider for R2 configuration", async () => {
    const provider = await getStorageProviderForBucket("r2-hot");
    expect(provider).toBeInstanceOf(S3StorageProvider);
  });
});
