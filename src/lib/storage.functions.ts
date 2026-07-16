import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

/**
 * Phase 3 — Storage server functions
 *
 * Thin, RLS-scoped read/write layer for the multi-tier storage system.
 * Signed-URL issuance and pipeline transitions are intentional stubs:
 * the real provider SDK (R2/B2/Bunny) lives on the eternal-invite
 * backend, so we simulate the response shape here.
 */

export const listStorageOverview = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase } = context;
    const [buckets, assets, rules] = await Promise.all([
      supabase.from("storage_buckets").select("*").order("tier"),
      supabase
        .from("storage_assets")
        .select("id,original_name,bytes,tier,mime,avif_status,thumb_status,last_accessed_at,bucket_id")
        .order("bytes", { ascending: false })
        .limit(50),
      supabase.from("storage_tier_rules").select("*").eq("enabled", true),
    ]);
    return {
      buckets: buckets.data ?? [],
      assets: assets.data ?? [],
      rules: rules.data ?? [],
    };
  });

export const issueSignedUrl = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ assetId: z.string().uuid(), ttl: z.number().min(60).max(86400).default(3600) }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: asset, error } = await supabase
      .from("storage_assets")
      .select("id,path,bucket_id,owner_id,tier")
      .eq("id", data.assetId)
      .maybeSingle();
    if (error || !asset) throw new Response("Not found", { status: 404 });

    // touch last_accessed_at for tier automation
    await supabase.from("storage_assets").update({ last_accessed_at: new Date().toISOString() }).eq("id", asset.id);

    // Stub: in production this delegates to R2/B2/Bunny presigner
    const expiresAt = new Date(Date.now() + data.ttl * 1000).toISOString();
    return {
      url: `https://cdn.ryzion.app/${asset.path}?token=stub&exp=${encodeURIComponent(expiresAt)}`,
      expiresAt,
      issuedBy: userId,
    };
  });

export const retierAsset = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ assetId: z.string().uuid(), toTier: z.enum(["hot", "warm", "cold"]) }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase } = context;
    const { data: updated, error } = await supabase
      .from("storage_assets")
      .update({ tier: data.toTier, updated_at: new Date().toISOString() })
      .eq("id", data.assetId)
      .select("id,tier")
      .maybeSingle();
    if (error) throw new Response(error.message, { status: 400 });
    return updated;
  });
