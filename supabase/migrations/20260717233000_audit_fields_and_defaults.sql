-- 1. Create SELECT and UPDATE RLS policies on public.studios for tenant member access
DROP POLICY IF EXISTS "tenant_members_read_own_studio" ON public.studios;
DROP POLICY IF EXISTS "tenant_members_update_own_studio" ON public.studios;

CREATE POLICY "tenant_members_read_own_studio" ON public.studios 
  FOR SELECT TO authenticated 
  USING (id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'));

CREATE POLICY "tenant_members_update_own_studio" ON public.studios 
  FOR UPDATE TO authenticated 
  USING (id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'))
  WITH CHECK (id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'));


-- 2. Define Audit & Soft Delete Fields function/macro additions
-- We will apply column defaults and audit columns to all tenant operational tables.

-- List of tables: 
-- profiles, projects, calendar_events, invoices, payments, gallery_albums, crm_tasks, crm_pipelines, crm_stages, crm_leads, wedding_invites, team_members, team_attendance, domains, support_tickets, subscriptions

DO $$ 
DECLARE
  tbl text;
  tbls text[] := ARRAY[
    'profiles', 'projects', 'calendar_events', 'invoices', 'payments', 
    'gallery_albums', 'crm_tasks', 'crm_pipelines', 'crm_stages', 'crm_leads', 
    'wedding_invites', 'team_members', 'team_attendance', 'domains', 
    'support_tickets', 'subscriptions'
  ];
BEGIN
  FOREACH tbl IN ARRAY tbls LOOP
    -- Add created_by column
    EXECUTE format('ALTER TABLE public.%I ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL DEFAULT auth.uid();', tbl);
    -- Add updated_by column
    EXECUTE format('ALTER TABLE public.%I ADD COLUMN IF NOT EXISTS updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL DEFAULT auth.uid();', tbl);
    -- Add deleted_at column
    EXECUTE format('ALTER TABLE public.%I ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;', tbl);
    -- Create partial index for deleted_at
    EXECUTE format('CREATE INDEX IF NOT EXISTS %I ON public.%I (deleted_at) WHERE deleted_at IS NULL;', 'idx_' || tbl || '_deleted_at', tbl);
  END LOOP;
END $$;


-- Repeat for tables using tenant_id instead of studio_id
DO $$ 
DECLARE
  tbl text;
  tbls text[] := ARRAY['storage_assets', 'builder_sites'];
BEGIN
  FOREACH tbl IN ARRAY tbls LOOP
    EXECUTE format('ALTER TABLE public.%I ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL DEFAULT auth.uid();', tbl);
    EXECUTE format('ALTER TABLE public.%I ADD COLUMN IF NOT EXISTS updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL DEFAULT auth.uid();', tbl);
    EXECUTE format('ALTER TABLE public.%I ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;', tbl);
    EXECUTE format('CREATE INDEX IF NOT EXISTS %I ON public.%I (deleted_at) WHERE deleted_at IS NULL;', 'idx_' || tbl || '_deleted_at', tbl);
  END LOOP;
END $$;


-- 3. Set dynamic studio_id / tenant_id defaults
ALTER TABLE public.projects ALTER COLUMN studio_id SET DEFAULT public.current_user_studio_id();
ALTER TABLE public.calendar_events ALTER COLUMN studio_id SET DEFAULT public.current_user_studio_id();
ALTER TABLE public.invoices ALTER COLUMN studio_id SET DEFAULT public.current_user_studio_id();
ALTER TABLE public.payments ALTER COLUMN studio_id SET DEFAULT public.current_user_studio_id();
ALTER TABLE public.gallery_albums ALTER COLUMN studio_id SET DEFAULT public.current_user_studio_id();
ALTER TABLE public.crm_tasks ALTER COLUMN studio_id SET DEFAULT public.current_user_studio_id();
ALTER TABLE public.crm_pipelines ALTER COLUMN studio_id SET DEFAULT public.current_user_studio_id();
ALTER TABLE public.crm_stages ALTER COLUMN studio_id SET DEFAULT public.current_user_studio_id();
ALTER TABLE public.crm_leads ALTER COLUMN studio_id SET DEFAULT public.current_user_studio_id();
ALTER TABLE public.wedding_invites ALTER COLUMN studio_id SET DEFAULT public.current_user_studio_id();
ALTER TABLE public.team_members ALTER COLUMN studio_id SET DEFAULT public.current_user_studio_id();
ALTER TABLE public.team_attendance ALTER COLUMN studio_id SET DEFAULT public.current_user_studio_id();
ALTER TABLE public.domains ALTER COLUMN studio_id SET DEFAULT public.current_user_studio_id();
ALTER TABLE public.support_tickets ALTER COLUMN studio_id SET DEFAULT public.current_user_studio_id();
ALTER TABLE public.subscriptions ALTER COLUMN studio_id SET DEFAULT public.current_user_studio_id();

ALTER TABLE public.storage_assets ALTER COLUMN tenant_id SET DEFAULT public.current_user_studio_id();
ALTER TABLE public.builder_sites ALTER COLUMN tenant_id SET DEFAULT public.current_user_studio_id();


-- 4. Recreate RLS Policies to enforce deleted_at filtering
-- Profiles
DROP POLICY IF EXISTS "tenant_profiles_read" ON public.profiles;
DROP POLICY IF EXISTS "tenant_profiles_write" ON public.profiles;
CREATE POLICY "tenant_profiles_read" ON public.profiles FOR SELECT TO authenticated
  USING ((studio_id = public.current_user_studio_id() OR id = auth.uid() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL);
CREATE POLICY "tenant_profiles_write" ON public.profiles FOR ALL TO authenticated
  USING ((studio_id = public.current_user_studio_id() OR id = auth.uid() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL)
  WITH CHECK ((studio_id = public.current_user_studio_id() OR id = auth.uid() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL);

-- Projects
DROP POLICY IF EXISTS "tenant_projects" ON public.projects;
CREATE POLICY "tenant_projects" ON public.projects FOR ALL TO authenticated
  USING ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL)
  WITH CHECK ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL);

-- Calendar Events
DROP POLICY IF EXISTS "tenant_calendar_events" ON public.calendar_events;
CREATE POLICY "tenant_calendar_events" ON public.calendar_events FOR ALL TO authenticated
  USING ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL)
  WITH CHECK ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL);

-- Invoices
DROP POLICY IF EXISTS "tenant_invoices" ON public.invoices;
CREATE POLICY "tenant_invoices" ON public.invoices FOR ALL TO authenticated
  USING ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL)
  WITH CHECK ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL);

-- Payments
DROP POLICY IF EXISTS "tenant_payments" ON public.payments;
CREATE POLICY "tenant_payments" ON public.payments FOR ALL TO authenticated
  USING ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL)
  WITH CHECK ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL);

-- Gallery Albums
DROP POLICY IF EXISTS "tenant_gallery_albums" ON public.gallery_albums;
CREATE POLICY "tenant_gallery_albums" ON public.gallery_albums FOR ALL TO authenticated
  USING ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL)
  WITH CHECK ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL);

-- CRM Tasks
DROP POLICY IF EXISTS "tenant_crm_tasks" ON public.crm_tasks;
CREATE POLICY "tenant_crm_tasks" ON public.crm_tasks FOR ALL TO authenticated
  USING ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL)
  WITH CHECK ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL);

-- CRM Pipelines
DROP POLICY IF EXISTS "tenant_crm_pipelines" ON public.crm_pipelines;
CREATE POLICY "tenant_crm_pipelines" ON public.crm_pipelines FOR ALL TO authenticated
  USING ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL)
  WITH CHECK ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL);

-- CRM Stages
DROP POLICY IF EXISTS "tenant_crm_stages" ON public.crm_stages;
CREATE POLICY "tenant_crm_stages" ON public.crm_stages FOR ALL TO authenticated
  USING ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL)
  WITH CHECK ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL);

-- CRM Leads
DROP POLICY IF EXISTS "tenant_crm_leads" ON public.crm_leads;
CREATE POLICY "tenant_crm_leads" ON public.crm_leads FOR ALL TO authenticated
  USING ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL)
  WITH CHECK ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL);

-- Digital/Wedding Invites
DROP POLICY IF EXISTS "tenant_wedding_invites" ON public.wedding_invites;
CREATE POLICY "tenant_wedding_invites" ON public.wedding_invites FOR ALL TO authenticated
  USING ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL)
  WITH CHECK ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL);

-- Team Members
DROP POLICY IF EXISTS "tenant_team_members" ON public.team_members;
CREATE POLICY "tenant_team_members" ON public.team_members FOR ALL TO authenticated
  USING ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL)
  WITH CHECK ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL);

-- Team Attendance
DROP POLICY IF EXISTS "tenant_team_attendance" ON public.team_attendance;
CREATE POLICY "tenant_team_attendance" ON public.team_attendance FOR ALL TO authenticated
  USING ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL)
  WITH CHECK ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL);

-- Domains
DROP POLICY IF EXISTS "tenant_domains" ON public.domains;
CREATE POLICY "tenant_domains" ON public.domains FOR ALL TO authenticated
  USING ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL)
  WITH CHECK ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL);

-- Support Tickets
DROP POLICY IF EXISTS "tenant_support_tickets" ON public.support_tickets;
CREATE POLICY "tenant_support_tickets" ON public.support_tickets FOR ALL TO authenticated
  USING ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL)
  WITH CHECK ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL);

-- Subscriptions
DROP POLICY IF EXISTS "tenant_subscriptions" ON public.subscriptions;
CREATE POLICY "tenant_subscriptions" ON public.subscriptions FOR SELECT TO authenticated
  USING ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL);

-- Storage Assets
DROP POLICY IF EXISTS "tenant_storage_assets" ON public.storage_assets;
CREATE POLICY "tenant_storage_assets" ON public.storage_assets FOR ALL TO authenticated
  USING ((tenant_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL)
  WITH CHECK ((tenant_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL);

-- Builder Sites
DROP POLICY IF EXISTS "tenant_builder_sites" ON public.builder_sites;
CREATE POLICY "tenant_builder_sites" ON public.builder_sites FOR ALL TO authenticated
  USING ((tenant_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL)
  WITH CHECK ((tenant_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL);


-- 5. Child Table tenant RLS security gates
-- Builder Versions
DROP POLICY IF EXISTS "tenant_builder_versions" ON public.builder_versions;
CREATE POLICY "tenant_builder_versions" ON public.builder_versions FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.builder_sites s 
      WHERE s.id = site_id 
        AND s.tenant_id = public.current_user_studio_id()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.builder_sites s 
      WHERE s.id = site_id 
        AND s.tenant_id = public.current_user_studio_id()
    )
  );

-- Builder AI Generations
DROP POLICY IF EXISTS "tenant_builder_ai_generations" ON public.builder_ai_generations;
CREATE POLICY "tenant_builder_ai_generations" ON public.builder_ai_generations FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.builder_sites s 
      WHERE s.id = site_id 
        AND s.tenant_id = public.current_user_studio_id()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.builder_sites s 
      WHERE s.id = site_id 
        AND s.tenant_id = public.current_user_studio_id()
    )
  );
