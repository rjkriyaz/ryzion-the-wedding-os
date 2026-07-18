import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const leadInput = z.object({
  couple_name: z.string().min(1).max(200),
  contact_email: z.string().email().max(255).optional().nullable(),
  contact_phone: z.string().max(40).optional().nullable(),
  city: z.string().max(120).optional().nullable(),
  event_type: z.string().max(60).optional().nullable(),
  wedding_date: z.string().optional().nullable(),
  budget_amount: z.number().nonnegative().optional().nullable(),
  currency: z.string().max(6).optional(),
  source: z.string().max(60).optional().nullable(),
  notes: z.string().max(4000).optional().nullable(),
  score: z.number().int().min(0).max(100).optional(),
  stage_id: z.string().uuid().optional(),
});

async function getOrCreatePipeline(supabase: any, userId: string) {
  const { data: existing } = await supabase
    .from("crm_pipelines")
    .select("id")
    .eq("owner_id", userId)
    .eq("is_default", true)
    .maybeSingle();
  if (existing) return existing.id as string;

  const { data: pipe, error: pErr } = await supabase
    .from("crm_pipelines")
    .insert({ owner_id: userId, name: "Wedding Sales", is_default: true })
    .select("id")
    .single();
  if (pErr) throw pErr;

  const stages = [
    { name: "New Enquiry", color: "#5B7FFF", position: 0 },
    { name: "Qualified", color: "#8B5CF6", position: 1 },
    { name: "Proposal Sent", color: "#EC4899", position: 2 },
    { name: "Negotiation", color: "#F59E0B", position: 3 },
    { name: "Booked", color: "#10B981", position: 4, is_won: true },
    { name: "Lost", color: "#EF4444", position: 5, is_lost: true },
  ];
  await supabase.from("crm_stages").insert(
    stages.map((s) => ({ ...s, pipeline_id: pipe.id, owner_id: userId })),
  );
  return pipe.id as string;
}

export const getCrmBoard = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const pipelineId = await getOrCreatePipeline(supabase, userId);

    const [{ data: stages }, { data: leads }] = await Promise.all([
      supabase
        .from("crm_stages")
        .select("id,name,color,position,is_won,is_lost")
        .eq("pipeline_id", pipelineId)
        .order("position"),
      supabase
        .from("crm_leads")
        .select(
          "id,couple_name,contact_email,contact_phone,city,event_type,wedding_date,budget_amount,currency,source,notes,score,stage_id,position,status,updated_at",
        )
        .eq("pipeline_id", pipelineId)
        .order("position"),
    ]);

    return {
      pipelineId,
      stages: stages ?? [],
      leads: leads ?? [],
    };
  });

export const createLead = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => leadInput.parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const pipelineId = await getOrCreatePipeline(supabase, userId);

    let stageId = data.stage_id;
    if (!stageId) {
      const { data: firstStage } = await supabase
        .from("crm_stages")
        .select("id")
        .eq("pipeline_id", pipelineId)
        .order("position")
        .limit(1)
        .single();
      stageId = firstStage!.id;
    }

    const { data: posRow } = await supabase
      .from("crm_leads")
      .select("position")
      .eq("stage_id", stageId)
      .order("position", { ascending: false })
      .limit(1)
      .maybeSingle();
    const nextPos = (posRow?.position ?? -1) + 1;

    const { data: lead, error } = await supabase
      .from("crm_leads")
      .insert({
        ...data,
        stage_id: stageId,
        pipeline_id: pipelineId,
        owner_id: userId,
        position: nextPos,
        last_activity_at: new Date().toISOString(),
      })
      .select()
      .single();
    if (error) throw error;
    return lead;
  });

export const moveLead = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        lead_id: z.string().uuid(),
        stage_id: z.string().uuid(),
        position: z.number().int().min(0),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { error } = await supabase
      .from("crm_leads")
      .update({
        stage_id: data.stage_id,
        position: data.position,
        last_activity_at: new Date().toISOString(),
      })
      .eq("id", data.lead_id)
      .eq("owner_id", userId);
    if (error) throw error;
    return { ok: true };
  });

export const updateLead = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    leadInput.partial().extend({ id: z.string().uuid() }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { id, ...patch } = data;
    const { error } = await supabase
      .from("crm_leads")
      .update(patch)
      .eq("id", id)
      .eq("owner_id", userId);
    if (error) throw error;
    return { ok: true };
  });

export const deleteLead = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { error } = await supabase
      .from("crm_leads")
      .delete()
      .eq("id", data.id)
      .eq("owner_id", userId);
    if (error) throw error;
    return { ok: true };
  });

export const getUpcomingWeddings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase } = context;
    const today = new Date().toISOString().slice(0, 10);
    const { data } = await supabase
      .from("crm_leads")
      .select("id,couple_name,wedding_date,city,budget_amount,currency")
      .not("wedding_date", "is", null)
      .gte("wedding_date", today)
      .order("wedding_date", { ascending: true })
      .limit(8);
    return data ?? [];
  });
