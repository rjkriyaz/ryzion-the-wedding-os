-- 1. Migrate Roles type to TEXT for dynamic roles support
-- Dropping dependent policies/functions first
DROP POLICY IF EXISTS "superadmin reads all roles" ON public.user_roles;
DROP FUNCTION IF EXISTS public.has_role(uuid, public.app_role);

-- Alter user_roles column to TEXT
ALTER TABLE public.user_roles ALTER COLUMN role TYPE text;

-- Recreate has_role function with text argument
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role);
$$;

-- Restore superadmin role policy
CREATE POLICY "superadmin reads all roles" ON public.user_roles FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'superadmin'));

-- Safely drop old enum type
DROP TYPE IF EXISTS public.app_role CASCADE;


-- 2. Add studio_id / tenant_id columns to enforce multi-tenancy
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS studio_id UUID REFERENCES public.studios(id) ON DELETE SET NULL;
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS studio_id UUID REFERENCES public.studios(id) ON DELETE CASCADE;
ALTER TABLE public.calendar_events ADD COLUMN IF NOT EXISTS studio_id UUID REFERENCES public.studios(id) ON DELETE CASCADE;
ALTER TABLE public.invoices ADD COLUMN IF NOT EXISTS studio_id UUID REFERENCES public.studios(id) ON DELETE CASCADE;
ALTER TABLE public.payments ADD COLUMN IF NOT EXISTS studio_id UUID REFERENCES public.studios(id) ON DELETE CASCADE;
ALTER TABLE public.gallery_albums ADD COLUMN IF NOT EXISTS studio_id UUID REFERENCES public.studios(id) ON DELETE CASCADE;
ALTER TABLE public.crm_tasks ADD COLUMN IF NOT EXISTS studio_id UUID REFERENCES public.studios(id) ON DELETE CASCADE;
ALTER TABLE public.crm_pipelines ADD COLUMN IF NOT EXISTS studio_id UUID REFERENCES public.studios(id) ON DELETE CASCADE;
ALTER TABLE public.crm_stages ADD COLUMN IF NOT EXISTS studio_id UUID REFERENCES public.studios(id) ON DELETE CASCADE;
ALTER TABLE public.crm_leads ADD COLUMN IF NOT EXISTS studio_id UUID REFERENCES public.studios(id) ON DELETE CASCADE;
ALTER TABLE public.wedding_invites ADD COLUMN IF NOT EXISTS studio_id UUID REFERENCES public.studios(id) ON DELETE CASCADE;
ALTER TABLE public.team_members ADD COLUMN IF NOT EXISTS studio_id UUID REFERENCES public.studios(id) ON DELETE CASCADE;
ALTER TABLE public.team_attendance ADD COLUMN IF NOT EXISTS studio_id UUID REFERENCES public.studios(id) ON DELETE CASCADE;

-- Add foreign key constraints for tables using tenant_id
ALTER TABLE public.storage_assets DROP CONSTRAINT IF EXISTS storage_assets_tenant_id_fkey;
ALTER TABLE public.storage_assets ADD CONSTRAINT storage_assets_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.studios(id) ON DELETE CASCADE;

ALTER TABLE public.builder_sites DROP CONSTRAINT IF EXISTS builder_sites_tenant_id_fkey;
ALTER TABLE public.builder_sites ADD CONSTRAINT builder_sites_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.studios(id) ON DELETE CASCADE;


-- 3. Create helper function to extract user's current studio ID
CREATE OR REPLACE FUNCTION public.current_user_studio_id()
RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT studio_id FROM public.profiles WHERE id = auth.uid();
$$;


-- 4. Migrate existing records to assign studio_id based on profile owner
-- First link profiles to their studios (match on studio name)
UPDATE public.profiles p
SET studio_id = s.id
FROM public.studios s
WHERE lower(trim(p.studio)) = lower(trim(s.name)) AND p.studio_id IS NULL;

-- Fallback to assigning the first studio if not matched
UPDATE public.profiles
SET studio_id = (SELECT id FROM public.studios LIMIT 1)
WHERE studio_id IS NULL;

-- Link all child records to their owner's studio_id
UPDATE public.projects t SET studio_id = p.studio_id FROM public.profiles p WHERE t.owner_id = p.id AND t.studio_id IS NULL;
UPDATE public.calendar_events t SET studio_id = p.studio_id FROM public.profiles p WHERE t.owner_id = p.id AND t.studio_id IS NULL;
UPDATE public.invoices t SET studio_id = p.studio_id FROM public.profiles p WHERE t.owner_id = p.id AND t.studio_id IS NULL;
UPDATE public.payments t SET studio_id = p.studio_id FROM public.profiles p WHERE t.owner_id = p.id AND t.studio_id IS NULL;
UPDATE public.gallery_albums t SET studio_id = p.studio_id FROM public.profiles p WHERE t.owner_id = p.id AND t.studio_id IS NULL;
UPDATE public.crm_tasks t SET studio_id = p.studio_id FROM public.profiles p WHERE t.owner_id = p.id AND t.studio_id IS NULL;
UPDATE public.crm_pipelines t SET studio_id = p.studio_id FROM public.profiles p WHERE t.owner_id = p.id AND t.studio_id IS NULL;
UPDATE public.crm_stages t SET studio_id = p.studio_id FROM public.profiles p WHERE t.owner_id = p.id AND t.studio_id IS NULL;
UPDATE public.crm_leads t SET studio_id = p.studio_id FROM public.profiles p WHERE t.owner_id = p.id AND t.studio_id IS NULL;
UPDATE public.wedding_invites t SET studio_id = p.studio_id FROM public.profiles p WHERE t.owner_id = p.id AND t.studio_id IS NULL;
UPDATE public.team_members t SET studio_id = p.studio_id FROM public.profiles p WHERE t.owner_id = p.id AND t.studio_id IS NULL;
UPDATE public.team_attendance t SET studio_id = p.studio_id FROM public.profiles p WHERE t.owner_id = p.id AND t.studio_id IS NULL;


-- 5. Enable Row-Level Security (RLS) and recreate isolation policies
-- Profiles
DROP POLICY IF EXISTS "own profile read" ON public.profiles;
DROP POLICY IF EXISTS "own profile update" ON public.profiles;
DROP POLICY IF EXISTS "superadmin reads all profiles" ON public.profiles;
CREATE POLICY "tenant_profiles_read" ON public.profiles FOR SELECT TO authenticated
  USING (studio_id = public.current_user_studio_id() OR id = auth.uid() OR public.has_role(auth.uid(), 'superadmin'));
CREATE POLICY "tenant_profiles_write" ON public.profiles FOR ALL TO authenticated
  USING (studio_id = public.current_user_studio_id() OR id = auth.uid() OR public.has_role(auth.uid(), 'superadmin'))
  WITH CHECK (studio_id = public.current_user_studio_id() OR id = auth.uid() OR public.has_role(auth.uid(), 'superadmin'));

-- Projects
DROP POLICY IF EXISTS "Owners manage their projects" ON public.projects;
CREATE POLICY "tenant_projects" ON public.projects FOR ALL TO authenticated
  USING (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'))
  WITH CHECK (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'));

-- Calendar Events
DROP POLICY IF EXISTS "Users manage own calendar events" ON public.calendar_events;
CREATE POLICY "tenant_calendar_events" ON public.calendar_events FOR ALL TO authenticated
  USING (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'))
  WITH CHECK (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'));

-- Invoices
DROP POLICY IF EXISTS "Owners manage their invoices" ON public.invoices;
CREATE POLICY "tenant_invoices" ON public.invoices FOR ALL TO authenticated
  USING (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'))
  WITH CHECK (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'));

-- Payments
DROP POLICY IF EXISTS "Owners manage their payments" ON public.payments;
CREATE POLICY "tenant_payments" ON public.payments FOR ALL TO authenticated
  USING (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'))
  WITH CHECK (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'));

-- Gallery Albums
DROP POLICY IF EXISTS "Owners manage albums" ON public.gallery_albums;
CREATE POLICY "tenant_gallery_albums" ON public.gallery_albums FOR ALL TO authenticated
  USING (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'))
  WITH CHECK (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'));

-- CRM Tasks
DROP POLICY IF EXISTS "own tasks" ON public.crm_tasks;
CREATE POLICY "tenant_crm_tasks" ON public.crm_tasks FOR ALL TO authenticated
  USING (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'))
  WITH CHECK (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'));

-- CRM Pipelines
DROP POLICY IF EXISTS "own pipelines" ON public.crm_pipelines;
CREATE POLICY "tenant_crm_pipelines" ON public.crm_pipelines FOR ALL TO authenticated
  USING (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'))
  WITH CHECK (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'));

-- CRM Stages
DROP POLICY IF EXISTS "own stages" ON public.crm_stages;
CREATE POLICY "tenant_crm_stages" ON public.crm_stages FOR ALL TO authenticated
  USING (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'))
  WITH CHECK (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'));

-- CRM Leads
DROP POLICY IF EXISTS "own leads" ON public.crm_leads;
CREATE POLICY "tenant_crm_leads" ON public.crm_leads FOR ALL TO authenticated
  USING (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'))
  WITH CHECK (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'));

-- Digital/Wedding Invites
DROP POLICY IF EXISTS "Owners manage own invites" ON public.wedding_invites;
CREATE POLICY "tenant_wedding_invites" ON public.wedding_invites FOR ALL TO authenticated
  USING (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'))
  WITH CHECK (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'));

-- Team Members
DROP POLICY IF EXISTS "Owners manage team members" ON public.team_members;
CREATE POLICY "tenant_team_members" ON public.team_members FOR ALL TO authenticated
  USING (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'))
  WITH CHECK (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'));

-- Team Attendance
DROP POLICY IF EXISTS "Owners manage attendance" ON public.team_attendance;
CREATE POLICY "tenant_team_attendance" ON public.team_attendance FOR ALL TO authenticated
  USING (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'))
  WITH CHECK (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'));

-- Storage Assets
DROP POLICY IF EXISTS "Owners view their assets" ON public.storage_assets;
DROP POLICY IF EXISTS "Owners insert their assets" ON public.storage_assets;
DROP POLICY IF EXISTS "Owners update their assets" ON public.storage_assets;
DROP POLICY IF EXISTS "Owners delete their assets" ON public.storage_assets;
CREATE POLICY "tenant_storage_assets" ON public.storage_assets FOR ALL TO authenticated
  USING (tenant_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'))
  WITH CHECK (tenant_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'));

-- Builder Sites
DROP POLICY IF EXISTS "Owners manage sites" ON public.builder_sites;
CREATE POLICY "tenant_builder_sites" ON public.builder_sites FOR ALL TO authenticated
  USING (tenant_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'))
  WITH CHECK (tenant_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'));


-- 6. Add indexes on studio_id / tenant_id columns for optimization
CREATE INDEX IF NOT EXISTS idx_profiles_studio_id ON public.profiles(studio_id);
CREATE INDEX IF NOT EXISTS idx_projects_studio_id ON public.projects(studio_id);
CREATE INDEX IF NOT EXISTS idx_calendar_events_studio_id ON public.calendar_events(studio_id);
CREATE INDEX IF NOT EXISTS idx_invoices_studio_id ON public.invoices(studio_id);
CREATE INDEX IF NOT EXISTS idx_payments_studio_id ON public.payments(studio_id);
CREATE INDEX IF NOT EXISTS idx_gallery_albums_studio_id ON public.gallery_albums(studio_id);
CREATE INDEX IF NOT EXISTS idx_crm_tasks_studio_id ON public.crm_tasks(studio_id);
CREATE INDEX IF NOT EXISTS idx_crm_pipelines_studio_id ON public.crm_pipelines(studio_id);
CREATE INDEX IF NOT EXISTS idx_crm_stages_studio_id ON public.crm_stages(studio_id);
CREATE INDEX IF NOT EXISTS idx_crm_leads_studio_id ON public.crm_leads(studio_id);
CREATE INDEX IF NOT EXISTS idx_wedding_invites_studio_id ON public.wedding_invites(studio_id);
CREATE INDEX IF NOT EXISTS idx_team_members_studio_id ON public.team_members(studio_id);
CREATE INDEX IF NOT EXISTS idx_team_attendance_studio_id ON public.team_attendance(studio_id);
