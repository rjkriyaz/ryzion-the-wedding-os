import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

/**
 * Phase 6 — Storage delivery + WebP/AVIF pipeline
 *
 * - `listStorageOverview` — dashboard read (RLS-scoped)
 * - `issueSignedUrl` — REAL Supabase Storage signed URL when the asset
 *   lives in the private `ryzion-media` bucket, otherwise a stub CDN URL
 *   for legacy R2/B2/Bunny records.
 * - `enqueuePipeline` — enqueue thumb/webp/avif derivative jobs via the
 *   `enqueue_derivative_jobs` RPC. In this preview environment we also
 *   optimistically mark all three derivatives ready so the UI reflects
 *   pipeline completion; a real worker replaces this branch.
 * - `retierAsset` — move an asset between hot/warm/cold tiers.
 */

export const listStorageOverview = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase } = context;
    const [buckets, assets, rules, jobs] = await Promise.all([
      supabase.from("storage_buckets").select("*").order("tier"),
      supabase
        .from("storage_assets")
        .select(
          "id,original_name,bytes,tier,mime,avif_status,webp_status,thumb_status,last_accessed_at,bucket_id,path,derivatives",
        )
        .order("bytes", { ascending: false })
        .limit(50),
      supabase.from("storage_tier_rules").select("*").eq("enabled", true),
      supabase
        .from("storage_pipeline_jobs")
        .select("id,asset_id,kind,status,updated_at")
        .order("updated_at", { ascending: false })
        .limit(20),
    ]);
    return {
      buckets: buckets.data ?? [],
      assets: assets.data ?? [],
      rules: rules.data ?? [],
      jobs: jobs.data ?? [],
    };
  });

export const issueSignedUrl = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({
        assetId: z.string().uuid(),
        ttl: z.number().min(60).max(86400).default(3600),
        variant: z.enum(["original", "thumb", "webp", "avif"]).default("original"),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { enforce, logSecurityEvent } = await import("./rate-limit.server");
    const hit = await enforce("signed_url", `user:${userId}`);
    if (!hit.allowed) {
      await logSecurityEvent({
        eventType: "rate_limit_exceeded", severity: "warn",
        userId, bucket: "signed_url", route: "storage/signed-url",
        detail: { retry_after: hit.retryAfter },
      });
      throw new Response(`Too many signed-URL requests. Try again in ${hit.retryAfter}s.`,
        { status: 429, headers: { "Retry-After": String(hit.retryAfter) } });
    }
    const { data: asset, error } = await supabase
      .from("storage_assets")
      .select("id,path,bucket_id,owner_id,tier,derivatives")
      .eq("id", data.assetId)
      .maybeSingle();
    if (error || !asset) throw new Response("Not found", { status: 404 });

    await supabase
      .from("storage_assets")
      .update({ last_accessed_at: new Date().toISOString() })
      .eq("id", asset.id);

    // Pick the correct object path for the requested variant.
    const derivatives = (asset.derivatives ?? {}) as Record<string, string | undefined>;
    const objectPath =
      data.variant === "original" ? asset.path : derivatives[data.variant] ?? asset.path;

    // Backblaze B2 (S3-compatible) — activates when STORAGE_PROVIDER=b2.
    if (objectPath) {
      const { isB2Enabled, signGetB2 } = await import("./storage-b2.server");
      if (isB2Enabled()) {
        const ttl = Math.min(data.ttl, 900);
        const url = await signGetB2(objectPath, ttl);
        return {
          url,
          expiresAt: new Date(Date.now() + ttl * 1000).toISOString(),
          issuedBy: userId,
          variant: data.variant,
          provider: "b2",
        };
      }
    }

    // Real signed URL when the file lives in Supabase storage.
    if (asset.bucket_id === "ryzion-media" && objectPath) {
      const signed = await supabase.storage
        .from("ryzion-media")
        .createSignedUrl(objectPath, data.ttl);
      if (signed.data?.signedUrl) {
        return {
          url: signed.data.signedUrl,
          expiresAt: new Date(Date.now() + data.ttl * 1000).toISOString(),
          issuedBy: userId,
          variant: data.variant,
          provider: "supabase",
        };
      }
    }

    // Legacy R2/B2/Bunny origins — stub presigner shape.
    const expiresAt = new Date(Date.now() + data.ttl * 1000).toISOString();
    return {
      url: `https://cdn.ryzion.app/${objectPath}?variant=${data.variant}&exp=${encodeURIComponent(expiresAt)}`,
      expiresAt,
      issuedBy: userId,
      variant: data.variant,
      provider: "cdn-stub",
    };
  });

export const enqueuePipeline = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ assetId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase } = context;
    const { data: jobs, error } = await supabase.rpc("enqueue_derivative_jobs", {
      _asset: data.assetId,
    });
    if (error) throw new Response(error.message, { status: 400 });

    // Preview stub: simulate a worker completing the derivatives immediately.
    // Replace with a real Cloudflare/Bunny image-resizing worker in production.
    const { data: asset } = await supabase
      .from("storage_assets")
      .select("path")
      .eq("id", data.assetId)
      .maybeSingle();
    const base = asset?.path?.replace(/\.[^./]+$/, "") ?? data.assetId;
    const derivatives = {
      thumb: `${base}.thumb.webp`,
      webp: `${base}.webp`,
      avif: `${base}.avif`,
    };
    await supabase
      .from("storage_assets")
      .update({
        thumb_status: "ready",
        webp_status: "ready",
        avif_status: "ready",
        derivatives,
      })
      .eq("id", data.assetId);

    await supabase
      .from("storage_pipeline_jobs")
      .update({ status: "ready", output_path: null })
      .eq("asset_id", data.assetId);

    return { queued: jobs?.length ?? 0, derivatives };
  });

export const retierAsset = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({ assetId: z.string().uuid(), toTier: z.enum(["hot", "warm", "cold"]) }).parse(d),
  )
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
