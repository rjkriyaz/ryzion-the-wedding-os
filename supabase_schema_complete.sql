
-- Roles enum + user_roles + profiles + auto-profile trigger
DO $
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'app_role') THEN
    CREATE TYPE public.app_role AS ENUM ('superadmin','admin','staff','photographer','client','vendor');
  END IF;
END $;

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  studio TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "own profile read" ON public.profiles;
CREATE POLICY "own profile read" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
DROP POLICY IF EXISTS "own profile update" ON public.profiles;
CREATE POLICY "own profile update" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id);

CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE(user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "own roles read" ON public.user_roles;
CREATE POLICY "own roles read" ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role);
$$;

-- Superadmin can read all profiles + roles
DROP POLICY IF EXISTS "superadmin reads all profiles" ON public.profiles;
CREATE POLICY "superadmin reads all profiles" ON public.profiles FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'superadmin'));
DROP POLICY IF EXISTS "superadmin reads all roles" ON public.user_roles;
CREATE POLICY "superadmin reads all roles" ON public.user_roles FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'superadmin'));

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END; $$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

-- STUDIOS
CREATE TABLE IF NOT EXISTS public.studios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  owner_email text,
  plan text NOT NULL DEFAULT 'Creator',
  status text NOT NULL DEFAULT 'Active',
  mrr numeric NOT NULL DEFAULT 0,
  storage_gb numeric NOT NULL DEFAULT 0,
  users_count int NOT NULL DEFAULT 1,
  health int NOT NULL DEFAULT 90,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.studios TO authenticated;
GRANT ALL ON public.studios TO service_role;
ALTER TABLE public.studios ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "superadmin all studios" ON public.studios;
CREATE POLICY "superadmin all studios" ON public.studios FOR ALL TO authenticated
USING (public.has_role(auth.uid(), 'superadmin')) WITH CHECK (public.has_role(auth.uid(), 'superadmin'));

-- SUBSCRIPTIONS
CREATE TABLE IF NOT EXISTS public.subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  studio_id uuid REFERENCES public.studios(id) ON DELETE CASCADE,
  plan text NOT NULL,
  status text NOT NULL DEFAULT 'Active',
  amount numeric NOT NULL DEFAULT 0,
  renews_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.subscriptions TO authenticated;
GRANT ALL ON public.subscriptions TO service_role;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "superadmin all subs" ON public.subscriptions;
CREATE POLICY "superadmin all subs" ON public.subscriptions FOR ALL TO authenticated
USING (public.has_role(auth.uid(), 'superadmin')) WITH CHECK (public.has_role(auth.uid(), 'superadmin'));

-- COUPONS
CREATE TABLE IF NOT EXISTS public.coupons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  percent_off int NOT NULL DEFAULT 10,
  active boolean NOT NULL DEFAULT true,
  expires_at timestamptz,
  redemptions int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.coupons TO authenticated;
GRANT ALL ON public.coupons TO service_role;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "superadmin all coupons" ON public.coupons;
CREATE POLICY "superadmin all coupons" ON public.coupons FOR ALL TO authenticated
USING (public.has_role(auth.uid(), 'superadmin')) WITH CHECK (public.has_role(auth.uid(), 'superadmin'));

-- TEMPLATES
CREATE TABLE IF NOT EXISTS public.templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL DEFAULT 'Wedding',
  published boolean NOT NULL DEFAULT false,
  uses int NOT NULL DEFAULT 0,
  preview_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.templates TO authenticated;
GRANT ALL ON public.templates TO service_role;
ALTER TABLE public.templates ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "superadmin all templates" ON public.templates;
CREATE POLICY "superadmin all templates" ON public.templates FOR ALL TO authenticated
USING (public.has_role(auth.uid(), 'superadmin')) WITH CHECK (public.has_role(auth.uid(), 'superadmin'));

-- DOMAINS
CREATE TABLE IF NOT EXISTS public.domains (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  studio_id uuid REFERENCES public.studios(id) ON DELETE CASCADE,
  domain text NOT NULL,
  verified boolean NOT NULL DEFAULT false,
  ssl boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.domains TO authenticated;
GRANT ALL ON public.domains TO service_role;
ALTER TABLE public.domains ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "superadmin all domains" ON public.domains;
CREATE POLICY "superadmin all domains" ON public.domains FOR ALL TO authenticated
USING (public.has_role(auth.uid(), 'superadmin')) WITH CHECK (public.has_role(auth.uid(), 'superadmin'));

-- SUPPORT
CREATE TABLE IF NOT EXISTS public.support_tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  studio_id uuid REFERENCES public.studios(id) ON DELETE SET NULL,
  requester_email text,
  subject text NOT NULL,
  priority text NOT NULL DEFAULT 'normal',
  status text NOT NULL DEFAULT 'open',
  body text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.support_tickets TO authenticated;
GRANT ALL ON public.support_tickets TO service_role;
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "superadmin all tickets" ON public.support_tickets;
CREATE POLICY "superadmin all tickets" ON public.support_tickets FOR ALL TO authenticated
USING (public.has_role(auth.uid(), 'superadmin')) WITH CHECK (public.has_role(auth.uid(), 'superadmin'));

-- updated_at trigger
CREATE OR REPLACE FUNCTION public.tg_touch_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

DROP TRIGGER IF EXISTS t_studios_upd ON public.studios;
CREATE TRIGGER t_studios_upd BEFORE UPDATE ON public.studios FOR EACH ROW EXECUTE FUNCTION public.tg_touch_updated_at();
DROP TRIGGER IF EXISTS t_subs_upd ON public.subscriptions;
CREATE TRIGGER t_subs_upd BEFORE UPDATE ON public.subscriptions FOR EACH ROW EXECUTE FUNCTION public.tg_touch_updated_at();
DROP TRIGGER IF EXISTS t_coup_upd ON public.coupons;
CREATE TRIGGER t_coup_upd BEFORE UPDATE ON public.coupons FOR EACH ROW EXECUTE FUNCTION public.tg_touch_updated_at();
DROP TRIGGER IF EXISTS t_tmpl_upd ON public.templates;
CREATE TRIGGER t_tmpl_upd BEFORE UPDATE ON public.templates FOR EACH ROW EXECUTE FUNCTION public.tg_touch_updated_at();
DROP TRIGGER IF EXISTS t_dom_upd ON public.domains;
CREATE TRIGGER t_dom_upd BEFORE UPDATE ON public.domains FOR EACH ROW EXECUTE FUNCTION public.tg_touch_updated_at();
DROP TRIGGER IF EXISTS t_tick_upd ON public.support_tickets;
CREATE TRIGGER t_tick_upd BEFORE UPDATE ON public.support_tickets FOR EACH ROW EXECUTE FUNCTION public.tg_touch_updated_at();

-- SEED
INSERT INTO public.studios (name, owner_email, plan, status, mrr, storage_gb, users_count, health) VALUES
('Lens & Light Studios','studio@demo.com','Pro','Active',28000,42.3,12,94),
('Kriya Studios','ravi@kriya.co','Enterprise','Active',120000,318.2,42,98),
('Frame & Feather','owner@frameandfeather.in','Pro','Active',28000,88.4,12,91),
('Vermilion House','neha@vermilion.in','Creator','Trial',8400,12.1,4,74),
('Studio Aether','aether@studios.co','Creator','Active',8400,6.8,3,88),
('Beloved Frames','beloved@studios.co','Enterprise','Overdue',120000,412.7,28,62);

INSERT INTO public.subscriptions (studio_id, plan, status, amount, renews_at)
SELECT id, plan, CASE status WHEN 'Overdue' THEN 'past_due' WHEN 'Trial' THEN 'trialing' ELSE 'active' END, mrr, now() + interval '30 days' FROM public.studios;

INSERT INTO public.coupons (code, percent_off, active, expires_at, redemptions) VALUES
('LAUNCH50', 50, true, now() + interval '30 days', 142),
('WEDDING20', 20, true, now() + interval '90 days', 58),
('DIWALI30', 30, false, now() - interval '10 days', 214),
('CREATOR10', 10, true, null, 23);

INSERT INTO public.templates (name, category, published, uses, preview_url) VALUES
('Ivory Bloom', 'Wedding', true, 428, 'https://ryzion.app/t/ivory-bloom'),
('Midnight Vows', 'Wedding', true, 312, 'https://ryzion.app/t/midnight-vows'),
('Coastal Sangeet', 'Sangeet', true, 187, 'https://ryzion.app/t/coastal-sangeet'),
('Regal Baraat', 'Wedding', false, 0, null),
('Minimal Save-the-date', 'STD', true, 522, 'https://ryzion.app/t/minimal-std');

INSERT INTO public.domains (studio_id, domain, verified, ssl)
SELECT id, lower(replace(name,' ','')) || '.ryzion.app', true, true FROM public.studios;

INSERT INTO public.domains (studio_id, domain, verified, ssl)
SELECT id, 'www.' || lower(replace(name,' ','')) || '.com', false, false FROM public.studios LIMIT 3;

INSERT INTO public.support_tickets (studio_id, requester_email, subject, priority, status, body)
SELECT s.id, s.owner_email,
  (ARRAY['Payment failed on renewal','R2 upload keeps timing out','Custom domain not verifying','Need to change primary owner','Bulk restore deleted album'])[1 + (random()*4)::int],
  (ARRAY['low','normal','high','urgent'])[1 + (random()*3)::int],
  (ARRAY['open','pending','open','resolved'])[1 + (random()*3)::int],
  'Auto-generated seed ticket for demo.'
FROM public.studios s, generate_series(1,2);

-- Buckets registry
CREATE TABLE IF NOT EXISTS public.storage_buckets (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  provider text not null check (provider in ('r2','b2','bunny','s3','local')),
  tier text not null check (tier in ('hot','warm','cold')),
  region text,
  price_per_gb_month numeric(10,4) not null default 0,
  price_per_gb_egress numeric(10,4) not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Assets
CREATE TABLE IF NOT EXISTS public.storage_assets (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid,
  owner_id uuid references auth.users(id) on delete set null,
  bucket_id uuid references public.storage_buckets(id) on delete set null,
  path text not null,
  original_name text,
  mime text,
  bytes bigint not null default 0,
  checksum text,
  tier text not null default 'hot' check (tier in ('hot','warm','cold')),
  thumb_status text not null default 'pending' check (thumb_status in ('pending','ready','failed','skipped')),
  avif_status text not null default 'pending' check (avif_status in ('pending','ready','failed','skipped')),
  webp_status text not null default 'pending' check (webp_status in ('pending','ready','failed','skipped')),
  last_accessed_at timestamptz,
  signed_url_ttl_seconds int not null default 3600,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
CREATE INDEX IF NOT EXISTS idx_storage_assets_tenant ON public.storage_assets(tenant_id);
CREATE INDEX IF NOT EXISTS idx_storage_assets_tier ON public.storage_assets(tier);
CREATE INDEX IF NOT EXISTS idx_storage_assets_last_accessed ON public.storage_assets(last_accessed_at);

-- Daily usage rollup
CREATE TABLE IF NOT EXISTS public.storage_usage_daily (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid,
  bucket_id uuid references public.storage_buckets(id) on delete cascade,
  day date not null,
  bytes_stored bigint not null default 0,
  bytes_egress bigint not null default 0,
  requests_get bigint not null default 0,
  requests_put bigint not null default 0,
  cost_estimate numeric(12,4) not null default 0,
  unique (tenant_id, bucket_id, day)
);
CREATE INDEX IF NOT EXISTS idx_storage_usage_daily_tenant_day ON public.storage_usage_daily(tenant_id, day);

-- Tier automation rules
CREATE TABLE IF NOT EXISTS public.storage_tier_rules (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid,
  name text not null,
  from_tier text not null check (from_tier in ('hot','warm','cold')),
  to_tier text not null check (to_tier in ('hot','warm','cold')),
  older_than_days int not null,
  mime_prefix text,
  enabled boolean not null default true,
  created_at timestamptz not null default now()
);

-- Grants
GRANT SELECT, INSERT, UPDATE, DELETE ON public.storage_buckets TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.storage_assets TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.storage_usage_daily TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.storage_tier_rules TO authenticated;
GRANT ALL ON public.storage_buckets, public.storage_assets, public.storage_usage_daily, public.storage_tier_rules TO service_role;

-- RLS
ALTER TABLE public.storage_buckets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.storage_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.storage_usage_daily ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.storage_tier_rules ENABLE ROW LEVEL SECURITY;

-- Buckets: readable by all authenticated (shared registry); admins manage.
CREATE POLICY "Buckets readable by authenticated"
  ON public.storage_buckets FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins manage buckets"
  ON public.storage_buckets FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Assets: owner or admin
CREATE POLICY "Owners view their assets"
  ON public.storage_assets FOR SELECT TO authenticated
  USING (owner_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Owners insert their assets"
  ON public.storage_assets FOR INSERT TO authenticated
  WITH CHECK (owner_id = auth.uid());
CREATE POLICY "Owners update their assets"
  ON public.storage_assets FOR UPDATE TO authenticated
  USING (owner_id = auth.uid() OR public.has_role(auth.uid(), 'admin'))
  WITH CHECK (owner_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Owners delete their assets"
  ON public.storage_assets FOR DELETE TO authenticated
  USING (owner_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

-- Usage: admin only for now (aggregation data)
CREATE POLICY "Admins view usage"
  ON public.storage_usage_daily FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage usage"
  ON public.storage_usage_daily FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Rules: admin only
CREATE POLICY "Admins manage tier rules"
  ON public.storage_tier_rules FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Seed buckets and rules
INSERT INTO public.storage_buckets (code, name, provider, tier, region, price_per_gb_month, price_per_gb_egress)
VALUES
  ('r2-hot', 'Hot · Cloudflare R2', 'r2', 'hot', 'auto', 0.015, 0.000),
  ('b2-warm', 'Warm · Backblaze B2', 'b2', 'warm', 'us-west-004', 0.006, 0.010),
  ('bunny-cold', 'Cold · Bunny Edge', 'bunny', 'cold', 'global', 0.001, 0.005)
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.storage_tier_rules (name, from_tier, to_tier, older_than_days, mime_prefix)
VALUES
  ('Auto-warm delivered media after 30d', 'hot', 'warm', 30, 'image/'),
  ('Auto-cold archives after 90d', 'warm', 'cold', 90, null),
  ('Auto-cold RAW footage after 60d', 'hot', 'cold', 60, 'video/')
ON CONFLICT DO NOTHING;

CREATE TABLE IF NOT EXISTS public.builder_sites (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  tenant_id uuid,
  slug text not null,
  title text not null default 'Untitled site',
  template_code text,
  seo_title text,
  seo_description text,
  seo_og_image text,
  primary_font text default 'Instrument Serif',
  body_font text default 'Inter',
  palette jsonb not null default '["#0f0f10","#ffffff","#5B7FFF"]'::jsonb,
  content jsonb not null default '{"sections":[]}'::jsonb,
  published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner_id, slug)
);

CREATE TABLE IF NOT EXISTS public.builder_versions (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.builder_sites(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  label text,
  content jsonb not null,
  created_at timestamptz not null default now()
);
CREATE INDEX IF NOT EXISTS idx_builder_versions_site ON public.builder_versions(site_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.builder_templates (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  category text not null default 'wedding',
  tint text,
  sections jsonb not null default '[]'::jsonb,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

CREATE TABLE IF NOT EXISTS public.builder_ai_generations (
  id uuid primary key default gen_random_uuid(),
  site_id uuid references public.builder_sites(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  kind text not null,
  prompt text not null,
  output jsonb not null,
  created_at timestamptz not null default now()
);
CREATE INDEX IF NOT EXISTS idx_builder_ai_gen_site ON public.builder_ai_generations(site_id, created_at DESC);

-- Grants
GRANT SELECT, INSERT, UPDATE, DELETE ON public.builder_sites TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.builder_versions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.builder_templates TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.builder_ai_generations TO authenticated;
GRANT ALL ON public.builder_sites, public.builder_versions, public.builder_templates, public.builder_ai_generations TO service_role;

-- RLS
ALTER TABLE public.builder_sites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.builder_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.builder_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.builder_ai_generations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners manage sites"
  ON public.builder_sites FOR ALL TO authenticated
  USING (owner_id = auth.uid() OR public.has_role(auth.uid(), 'admin'))
  WITH CHECK (owner_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Owners manage versions"
  ON public.builder_versions FOR ALL TO authenticated
  USING (owner_id = auth.uid() OR public.has_role(auth.uid(), 'admin'))
  WITH CHECK (owner_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Templates readable by authenticated"
  ON public.builder_templates FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins manage templates"
  ON public.builder_templates FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Owners manage ai generations"
  ON public.builder_ai_generations FOR ALL TO authenticated
  USING (owner_id = auth.uid() OR public.has_role(auth.uid(), 'admin'))
  WITH CHECK (owner_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

-- Touch triggers
DROP TRIGGER IF EXISTS builder_sites_touch ON public.builder_sites;
DROP TRIGGER IF EXISTS builder_sites_touch ON public.builder_sites;
CREATE TRIGGER builder_sites_touch BEFORE UPDATE ON public.builder_sites
  FOR EACH ROW EXECUTE FUNCTION public.tg_touch_updated_at();

-- Seed templates
INSERT INTO public.builder_templates (code, name, category, tint, sections) VALUES
  ('aurora', 'Aurora', 'wedding', 'from-rose-300 to-violet-400',
   '[{"type":"nav"},{"type":"hero","variant":"gradient"},{"type":"events"},{"type":"gallery"},{"type":"rsvp"},{"type":"footer"}]'::jsonb),
  ('monolith', 'Monolith', 'wedding', 'from-zinc-300 to-zinc-500',
   '[{"type":"nav"},{"type":"hero","variant":"minimal"},{"type":"story"},{"type":"events"},{"type":"rsvp"},{"type":"footer"}]'::jsonb),
  ('meadow', 'Meadow', 'wedding', 'from-emerald-300 to-teal-400',
   '[{"type":"nav"},{"type":"hero","variant":"image"},{"type":"events"},{"type":"gallery"},{"type":"rsvp"},{"type":"footer"}]'::jsonb),
  ('riviera', 'Riviera', 'wedding', 'from-sky-300 to-indigo-400',
   '[{"type":"nav"},{"type":"hero","variant":"split"},{"type":"story"},{"type":"gallery"},{"type":"rsvp"},{"type":"footer"}]'::jsonb)
ON CONFLICT (code) DO NOTHING;

-- CRM Leads / Pipeline / Wedding Countdowns

CREATE TABLE IF NOT EXISTS public.crm_pipelines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  is_default BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.crm_pipelines TO authenticated;
GRANT ALL ON public.crm_pipelines TO service_role;
ALTER TABLE public.crm_pipelines ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "own pipelines" ON public.crm_pipelines;
CREATE POLICY "own pipelines" ON public.crm_pipelines FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

CREATE TABLE IF NOT EXISTS public.crm_stages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pipeline_id UUID NOT NULL REFERENCES public.crm_pipelines(id) ON DELETE CASCADE,
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT '#5B7FFF',
  position INT NOT NULL DEFAULT 0,
  is_won BOOLEAN NOT NULL DEFAULT false,
  is_lost BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.crm_stages TO authenticated;
GRANT ALL ON public.crm_stages TO service_role;
ALTER TABLE public.crm_stages ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "own stages" ON public.crm_stages;
CREATE POLICY "own stages" ON public.crm_stages FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

CREATE TABLE IF NOT EXISTS public.crm_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  pipeline_id UUID NOT NULL REFERENCES public.crm_pipelines(id) ON DELETE CASCADE,
  stage_id UUID NOT NULL REFERENCES public.crm_stages(id) ON DELETE RESTRICT,
  couple_name TEXT NOT NULL,
  contact_email TEXT,
  contact_phone TEXT,
  city TEXT,
  event_type TEXT,
  wedding_date DATE,
  budget_amount NUMERIC(12,2),
  currency TEXT NOT NULL DEFAULT 'INR',
  source TEXT,
  notes TEXT,
  position INT NOT NULL DEFAULT 0,
  score INT NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active',
  last_activity_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.crm_leads TO authenticated;
GRANT ALL ON public.crm_leads TO service_role;
ALTER TABLE public.crm_leads ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "own leads" ON public.crm_leads;
CREATE POLICY "own leads" ON public.crm_leads FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

CREATE INDEX IF NOT EXISTS crm_leads_stage_idx ON public.crm_leads(stage_id, position);
CREATE INDEX IF NOT EXISTS crm_leads_pipeline_idx ON public.crm_leads(pipeline_id);
CREATE INDEX IF NOT EXISTS crm_leads_wedding_idx ON public.crm_leads(wedding_date);

DROP TRIGGER IF EXISTS trg_pipelines_touch ON public.crm_pipelines;
CREATE TRIGGER trg_pipelines_touch BEFORE UPDATE ON public.crm_pipelines FOR EACH ROW EXECUTE FUNCTION public.tg_touch_updated_at();
DROP TRIGGER IF EXISTS trg_stages_touch ON public.crm_stages;
CREATE TRIGGER trg_stages_touch BEFORE UPDATE ON public.crm_stages FOR EACH ROW EXECUTE FUNCTION public.tg_touch_updated_at();
DROP TRIGGER IF EXISTS trg_leads_touch ON public.crm_leads;
CREATE TRIGGER trg_leads_touch BEFORE UPDATE ON public.crm_leads FOR EACH ROW EXECUTE FUNCTION public.tg_touch_updated_at();

-- Bootstrap a default pipeline & stages when a lead is inserted without one
CREATE OR REPLACE FUNCTION public.ensure_default_pipeline(_user UUID)
RETURNS UUID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE pid UUID;
BEGIN
  SELECT id INTO pid FROM public.crm_pipelines WHERE owner_id = _user AND is_default = true LIMIT 1;
  IF pid IS NULL THEN
    INSERT INTO public.crm_pipelines(owner_id, name, is_default) VALUES (_user, 'Wedding Sales', true) RETURNING id INTO pid;
    INSERT INTO public.crm_stages(pipeline_id, owner_id, name, color, position, is_won, is_lost) VALUES
      (pid, _user, 'New Enquiry', '#5B7FFF', 0, false, false),
      (pid, _user, 'Qualified', '#8B5CF6', 1, false, false),
      (pid, _user, 'Proposal Sent', '#EC4899', 2, false, false),
      (pid, _user, 'Negotiation', '#F59E0B', 3, false, false),
      (pid, _user, 'Booked', '#10B981', 4, true, false),
      (pid, _user, 'Lost', '#EF4444', 5, false, true);
  END IF;
  RETURN pid;
END; $$;
REVOKE EXECUTE ON FUNCTION public.ensure_default_pipeline(uuid) FROM PUBLIC, anon, authenticated;
ALTER TABLE public.storage_assets
  ADD COLUMN IF NOT EXISTS derivatives JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS webp_status TEXT NOT NULL DEFAULT 'pending';

CREATE TABLE IF NOT EXISTS public.storage_pipeline_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_id UUID NOT NULL REFERENCES public.storage_assets(id) ON DELETE CASCADE,
  owner_id UUID NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('thumb','webp','avif')),
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','running','ready','failed')),
  attempts INT NOT NULL DEFAULT 0,
  error TEXT,
  output_path TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.storage_pipeline_jobs TO authenticated;
GRANT ALL ON public.storage_pipeline_jobs TO service_role;

ALTER TABLE public.storage_pipeline_jobs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "owner manages pipeline jobs"
  ON public.storage_pipeline_jobs FOR ALL
  USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

CREATE INDEX IF NOT EXISTS storage_pipeline_jobs_asset_idx ON public.storage_pipeline_jobs(asset_id);
CREATE INDEX IF NOT EXISTS storage_pipeline_jobs_status_idx ON public.storage_pipeline_jobs(status);

DROP TRIGGER IF EXISTS trg_pipeline_jobs_updated ON public.storage_pipeline_jobs;
CREATE TRIGGER trg_pipeline_jobs_updated BEFORE UPDATE ON public.storage_pipeline_jobs
  FOR EACH ROW EXECUTE FUNCTION public.tg_touch_updated_at();

CREATE OR REPLACE FUNCTION public.enqueue_derivative_jobs(_asset UUID)
RETURNS SETOF public.storage_pipeline_jobs
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _owner UUID;
  _mime TEXT;
BEGIN
  SELECT owner_id, mime INTO _owner, _mime FROM public.storage_assets WHERE id = _asset;
  IF _owner IS NULL THEN RAISE EXCEPTION 'asset not found'; END IF;
  IF _owner <> auth.uid() THEN RAISE EXCEPTION 'forbidden'; END IF;

  UPDATE public.storage_assets
    SET thumb_status = CASE WHEN thumb_status = 'ready' THEN thumb_status ELSE 'queued' END,
        webp_status  = CASE WHEN webp_status  = 'ready' THEN webp_status  ELSE 'queued' END,
        avif_status  = CASE WHEN avif_status  = 'ready' THEN avif_status  ELSE 'queued' END
    WHERE id = _asset;

  RETURN QUERY
    INSERT INTO public.storage_pipeline_jobs(asset_id, owner_id, kind)
    SELECT _asset, _owner, k
    FROM (VALUES ('thumb'), ('webp'), ('avif')) AS v(k)
    WHERE _mime IS NULL OR _mime LIKE 'image/%'
    RETURNING *;
END; $$;

CREATE POLICY "owner reads ryzion-media"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'ryzion-media' AND owner = auth.uid());

CREATE POLICY "owner writes ryzion-media"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'ryzion-media' AND owner = auth.uid());

CREATE POLICY "owner updates ryzion-media"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'ryzion-media' AND owner = auth.uid());

CREATE POLICY "owner deletes ryzion-media"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'ryzion-media' AND owner = auth.uid());

REVOKE ALL ON FUNCTION public.enqueue_derivative_jobs(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.enqueue_derivative_jobs(uuid) TO authenticated, service_role;

-- Invoices
CREATE TABLE IF NOT EXISTS public.invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL,
  number TEXT NOT NULL,
  client_name TEXT NOT NULL,
  lead_id UUID REFERENCES public.crm_leads(id) ON DELETE SET NULL,
  amount NUMERIC(14,2) NOT NULL DEFAULT 0,
  tax_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'INR',
  status TEXT NOT NULL DEFAULT 'draft', -- draft|sent|paid|overdue|void
  due_date DATE,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  paid_at TIMESTAMPTZ,
  notes TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS invoices_owner_idx ON public.invoices(owner_id, issued_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.invoices TO authenticated;
GRANT ALL ON public.invoices TO service_role;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Owner manages invoices" ON public.invoices;
CREATE POLICY "Owner manages invoices" ON public.invoices FOR ALL
  USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);
DROP TRIGGER IF EXISTS invoices_touch ON public.invoices;
CREATE TRIGGER invoices_touch BEFORE UPDATE ON public.invoices
  FOR EACH ROW EXECUTE FUNCTION public.tg_touch_updated_at();

-- Payments
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL,
  invoice_id UUID REFERENCES public.invoices(id) ON DELETE SET NULL,
  amount NUMERIC(14,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'INR',
  method TEXT NOT NULL, -- razorpay_upi|razorpay_card|neft|cash|other
  reference TEXT,
  client_name TEXT,
  received_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS payments_owner_idx ON public.payments(owner_id, received_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.payments TO authenticated;
GRANT ALL ON public.payments TO service_role;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Owner manages payments" ON public.payments;
CREATE POLICY "Owner manages payments" ON public.payments FOR ALL
  USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

-- Marketplace vendors — cross-tenant directory
CREATE TABLE IF NOT EXISTS public.marketplace_vendors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL, -- photographer|caterer|dj|florist|decor|mua|venue|other
  city TEXT,
  starting_price NUMERIC(14,2),
  price_unit TEXT DEFAULT 'package',
  rating NUMERIC(3,2) DEFAULT 5.0,
  jobs_completed INT NOT NULL DEFAULT 0,
  is_pro BOOLEAN NOT NULL DEFAULT false,
  is_verified BOOLEAN NOT NULL DEFAULT false,
  cover_tint TEXT DEFAULT 'from-[var(--op-brand)] to-purple-400',
  description TEXT,
  contact_email TEXT,
  contact_phone TEXT,
  tags TEXT[] NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'active', -- active|paused|removed
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS vendors_cat_idx ON public.marketplace_vendors(category, status);
GRANT SELECT ON public.marketplace_vendors TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.marketplace_vendors TO authenticated;
GRANT ALL ON public.marketplace_vendors TO service_role;
ALTER TABLE public.marketplace_vendors ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anyone auth can browse active vendors" ON public.marketplace_vendors;
CREATE POLICY "Anyone auth can browse active vendors" ON public.marketplace_vendors
  FOR SELECT TO authenticated USING (status = 'active' OR owner_id = auth.uid());
DROP POLICY IF EXISTS "Vendors manage own listing" ON public.marketplace_vendors;
CREATE POLICY "Vendors manage own listing" ON public.marketplace_vendors
  FOR INSERT TO authenticated WITH CHECK (owner_id = auth.uid());
DROP POLICY IF EXISTS "Vendors update own listing" ON public.marketplace_vendors;
CREATE POLICY "Vendors update own listing" ON public.marketplace_vendors
  FOR UPDATE TO authenticated USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());
DROP POLICY IF EXISTS "Vendors delete own listing" ON public.marketplace_vendors;
CREATE POLICY "Vendors delete own listing" ON public.marketplace_vendors
  FOR DELETE TO authenticated USING (owner_id = auth.uid());
DROP TRIGGER IF EXISTS vendors_touch ON public.marketplace_vendors;
CREATE TRIGGER vendors_touch BEFORE UPDATE ON public.marketplace_vendors
  FOR EACH ROW EXECUTE FUNCTION public.tg_touch_updated_at();

-- Quote requests
CREATE TABLE IF NOT EXISTS public.vendor_quotes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id UUID NOT NULL REFERENCES public.marketplace_vendors(id) ON DELETE CASCADE,
  requester_id UUID NOT NULL,
  event_date DATE,
  budget NUMERIC(14,2),
  message TEXT,
  status TEXT NOT NULL DEFAULT 'pending', -- pending|responded|booked|declined
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS quotes_vendor_idx ON public.vendor_quotes(vendor_id, created_at DESC);
GRANT SELECT, INSERT, UPDATE ON public.vendor_quotes TO authenticated;
GRANT ALL ON public.vendor_quotes TO service_role;
ALTER TABLE public.vendor_quotes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Requester or vendor owner reads quotes" ON public.vendor_quotes;
CREATE POLICY "Requester or vendor owner reads quotes" ON public.vendor_quotes
  FOR SELECT TO authenticated USING (
    requester_id = auth.uid()
    OR EXISTS (SELECT 1 FROM public.marketplace_vendors v WHERE v.id = vendor_id AND v.owner_id = auth.uid())
  );
DROP POLICY IF EXISTS "Anyone auth requests quote" ON public.vendor_quotes;
CREATE POLICY "Anyone auth requests quote" ON public.vendor_quotes
  FOR INSERT TO authenticated WITH CHECK (requester_id = auth.uid());
DROP POLICY IF EXISTS "Vendor owner updates quote" ON public.vendor_quotes;
CREATE POLICY "Vendor owner updates quote" ON public.vendor_quotes
  FOR UPDATE TO authenticated USING (
    EXISTS (SELECT 1 FROM public.marketplace_vendors v WHERE v.id = vendor_id AND v.owner_id = auth.uid())
  );

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS company_type TEXT,
  ADD COLUMN IF NOT EXISTS categories JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS onboarded_at TIMESTAMPTZ;

ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS profiles_company_type_check;
ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_company_type_check
  CHECK (company_type IS NULL OR company_type IN ('photography','planner','venue','decor','invitation','catering','makeup'));

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS team_size INTEGER,
  ADD COLUMN IF NOT EXISTS weddings_per_month INTEGER,
  ADD COLUMN IF NOT EXISTS disabled_modules JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS recommended_plan TEXT;
CREATE TABLE IF NOT EXISTS public.crm_tasks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  owner_id UUID NOT NULL,
  lead_id UUID REFERENCES public.crm_leads(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  notes TEXT,
  priority TEXT NOT NULL DEFAULT 'med' CHECK (priority IN ('low','med','high')),
  status TEXT NOT NULL DEFAULT 'backlog' CHECK (status IN ('backlog','in_progress','review','done')),
  due_date DATE,
  assignee TEXT,
  position INTEGER NOT NULL DEFAULT 0,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.crm_tasks TO authenticated;
GRANT ALL ON public.crm_tasks TO service_role;

ALTER TABLE public.crm_tasks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Owners manage their tasks" ON public.crm_tasks;
CREATE POLICY "Owners manage their tasks" ON public.crm_tasks
  FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

CREATE INDEX IF NOT EXISTS crm_tasks_owner_status_pos_idx ON public.crm_tasks(owner_id, status, position);
CREATE INDEX IF NOT EXISTS crm_tasks_owner_due_idx ON public.crm_tasks(owner_id, due_date);

DROP TRIGGER IF EXISTS crm_tasks_touch_updated_at ON public.crm_tasks;
CREATE TRIGGER crm_tasks_touch_updated_at BEFORE UPDATE ON public.crm_tasks
  FOR EACH ROW EXECUTE FUNCTION public.tg_touch_updated_at();
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'Wedding',
  event_date DATE,
  progress INTEGER NOT NULL DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  team_size INTEGER NOT NULL DEFAULT 1 CHECK (team_size >= 0),
  budget_inr NUMERIC(14,2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Planning' CHECK (status IN ('Kickoff','Planning','On track','At risk','Delivery','Wrap-up','Completed','Cancelled')),
  accent TEXT NOT NULL DEFAULT 'from-rose-400 to-orange-300',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.projects TO authenticated;
GRANT ALL ON public.projects TO service_role;

ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Owners manage their projects" ON public.projects;
CREATE POLICY "Owners manage their projects" ON public.projects
  FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

DROP TRIGGER IF EXISTS projects_touch_updated_at ON public.projects;
CREATE TRIGGER projects_touch_updated_at BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.tg_touch_updated_at();

CREATE INDEX IF NOT EXISTS projects_owner_event_idx ON public.projects(owner_id, event_date);
CREATE TABLE IF NOT EXISTS public.calendar_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  event_type TEXT NOT NULL DEFAULT 'meeting' CHECK (event_type IN ('shoot','meeting','wedding','delivery','call','other')),
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ,
  all_day BOOLEAN NOT NULL DEFAULT false,
  location TEXT,
  color TEXT NOT NULL DEFAULT '#5B7FFF',
  project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS calendar_events_owner_starts_idx ON public.calendar_events(owner_id, starts_at);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.calendar_events TO authenticated;
GRANT ALL ON public.calendar_events TO service_role;

ALTER TABLE public.calendar_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own calendar events"
  ON public.calendar_events FOR ALL
  USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

DROP TRIGGER IF EXISTS calendar_events_touch_updated_at ON public.calendar_events;
CREATE TRIGGER calendar_events_touch_updated_at BEFORE UPDATE ON public.calendar_events
  FOR EACH ROW EXECUTE FUNCTION public.tg_touch_updated_at();
CREATE TABLE IF NOT EXISTS public.team_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  role TEXT NOT NULL DEFAULT 'Crew',
  city TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive','on_leave')),
  load_pct INT NOT NULL DEFAULT 0 CHECK (load_pct BETWEEN 0 AND 100),
  jobs_count INT NOT NULL DEFAULT 0,
  rating NUMERIC(3,1) DEFAULT 0,
  base_salary NUMERIC(12,2) DEFAULT 0,
  tint TEXT DEFAULT 'from-violet-400 to-indigo-300',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.team_members TO authenticated;
GRANT ALL ON public.team_members TO service_role;

ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Owners manage team members" ON public.team_members;
CREATE POLICY "Owners manage team members" ON public.team_members
  FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

DROP TRIGGER IF EXISTS team_members_touch_updated_at ON public.team_members;
CREATE TRIGGER team_members_touch_updated_at BEFORE UPDATE ON public.team_members
  FOR EACH ROW EXECUTE FUNCTION public.tg_touch_updated_at();

CREATE INDEX IF NOT EXISTS team_members_owner_idx ON public.team_members(owner_id);


CREATE TABLE IF NOT EXISTS public.team_attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES public.team_members(id) ON DELETE CASCADE,
  day DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT NOT NULL DEFAULT 'present' CHECK (status IN ('present','absent','leave','half_day')),
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (member_id, day)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.team_attendance TO authenticated;
GRANT ALL ON public.team_attendance TO service_role;

ALTER TABLE public.team_attendance ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Owners manage attendance" ON public.team_attendance;
CREATE POLICY "Owners manage attendance" ON public.team_attendance
  FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

CREATE INDEX IF NOT EXISTS team_attendance_owner_day_idx ON public.team_attendance(owner_id, day);

CREATE TABLE IF NOT EXISTS public.gallery_albums (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  cover_tint TEXT NOT NULL DEFAULT 'from-rose-300 via-fuchsia-300 to-violet-400',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.gallery_albums TO authenticated;
GRANT ALL ON public.gallery_albums TO service_role;

ALTER TABLE public.gallery_albums ENABLE ROW LEVEL SECURITY;

CREATE POLICY "owner manages gallery albums"
ON public.gallery_albums FOR ALL
USING (auth.uid() = owner_id)
WITH CHECK (auth.uid() = owner_id);

DROP TRIGGER IF EXISTS gallery_albums_updated_at ON public.gallery_albums;
CREATE TRIGGER gallery_albums_updated_at BEFORE UPDATE ON public.gallery_albums
FOR EACH ROW EXECUTE FUNCTION public.tg_touch_updated_at();

ALTER TABLE public.storage_assets
  ADD COLUMN IF NOT EXISTS album_id UUID REFERENCES public.gallery_albums(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS starred BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_storage_assets_album ON public.storage_assets(album_id);
CREATE INDEX IF NOT EXISTS idx_storage_assets_owner_created ON public.storage_assets(owner_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.wedding_invites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  couple_a TEXT NOT NULL DEFAULT '',
  couple_b TEXT NOT NULL DEFAULT '',
  wedding_date DATE,
  venue TEXT NOT NULL DEFAULT '',
  template TEXT NOT NULL DEFAULT 'marigold',
  rsvp_slug TEXT NOT NULL DEFAULT '',
  recipient_count INT NOT NULL DEFAULT 0,
  channels JSONB NOT NULL DEFAULT '{"whatsapp":true,"email":true,"sms":false,"print":false}'::jsonb,
  status TEXT NOT NULL DEFAULT 'draft',
  version INT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.wedding_invites TO authenticated;
GRANT ALL ON public.wedding_invites TO service_role;

ALTER TABLE public.wedding_invites ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Owners manage own invites" ON public.wedding_invites;
CREATE POLICY "Owners manage own invites" ON public.wedding_invites
  FOR ALL TO authenticated
  USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

CREATE INDEX IF NOT EXISTS idx_wedding_invites_owner ON public.wedding_invites(owner_id, updated_at DESC);

DROP TRIGGER IF EXISTS trg_wedding_invites_touch ON public.wedding_invites;
CREATE TRIGGER trg_wedding_invites_touch BEFORE UPDATE ON public.wedding_invites
  FOR EACH ROW EXECUTE FUNCTION public.tg_touch_updated_at();

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS legal_name TEXT,
  ADD COLUMN IF NOT EXISTS gstin TEXT,
  ADD COLUMN IF NOT EXISTS phone TEXT,
  ADD COLUMN IF NOT EXISTS address TEXT,
  ADD COLUMN IF NOT EXISTS website TEXT,
  ADD COLUMN IF NOT EXISTS preferences JSONB NOT NULL DEFAULT '{
    "two_factor": true,
    "portal_branding": true,
    "auto_invoicing": true,
    "marketplace_listing": false,
    "copilot_enabled": true
  }'::jsonb;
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
DROP POLICY IF EXISTS "superadmin reads all roles" ON public.user_roles;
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
DROP POLICY IF EXISTS "tenant_profiles_read" ON public.profiles;
CREATE POLICY "tenant_profiles_read" ON public.profiles FOR SELECT TO authenticated
  USING (studio_id = public.current_user_studio_id() OR id = auth.uid() OR public.has_role(auth.uid(), 'superadmin'));
DROP POLICY IF EXISTS "tenant_profiles_write" ON public.profiles;
CREATE POLICY "tenant_profiles_write" ON public.profiles FOR ALL TO authenticated
  USING (studio_id = public.current_user_studio_id() OR id = auth.uid() OR public.has_role(auth.uid(), 'superadmin'))
  WITH CHECK (studio_id = public.current_user_studio_id() OR id = auth.uid() OR public.has_role(auth.uid(), 'superadmin'));

-- Projects
DROP POLICY IF EXISTS "Owners manage their projects" ON public.projects;
DROP POLICY IF EXISTS "tenant_projects" ON public.projects;
CREATE POLICY "tenant_projects" ON public.projects FOR ALL TO authenticated
  USING (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'))
  WITH CHECK (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'));

-- Calendar Events
DROP POLICY IF EXISTS "Users manage own calendar events" ON public.calendar_events;
DROP POLICY IF EXISTS "tenant_calendar_events" ON public.calendar_events;
CREATE POLICY "tenant_calendar_events" ON public.calendar_events FOR ALL TO authenticated
  USING (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'))
  WITH CHECK (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'));

-- Invoices
DROP POLICY IF EXISTS "Owners manage their invoices" ON public.invoices;
DROP POLICY IF EXISTS "tenant_invoices" ON public.invoices;
CREATE POLICY "tenant_invoices" ON public.invoices FOR ALL TO authenticated
  USING (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'))
  WITH CHECK (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'));

-- Payments
DROP POLICY IF EXISTS "Owners manage their payments" ON public.payments;
DROP POLICY IF EXISTS "tenant_payments" ON public.payments;
CREATE POLICY "tenant_payments" ON public.payments FOR ALL TO authenticated
  USING (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'))
  WITH CHECK (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'));

-- Gallery Albums
DROP POLICY IF EXISTS "Owners manage albums" ON public.gallery_albums;
DROP POLICY IF EXISTS "tenant_gallery_albums" ON public.gallery_albums;
CREATE POLICY "tenant_gallery_albums" ON public.gallery_albums FOR ALL TO authenticated
  USING (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'))
  WITH CHECK (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'));

-- CRM Tasks
DROP POLICY IF EXISTS "own tasks" ON public.crm_tasks;
DROP POLICY IF EXISTS "tenant_crm_tasks" ON public.crm_tasks;
CREATE POLICY "tenant_crm_tasks" ON public.crm_tasks FOR ALL TO authenticated
  USING (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'))
  WITH CHECK (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'));

-- CRM Pipelines
DROP POLICY IF EXISTS "own pipelines" ON public.crm_pipelines;
DROP POLICY IF EXISTS "tenant_crm_pipelines" ON public.crm_pipelines;
CREATE POLICY "tenant_crm_pipelines" ON public.crm_pipelines FOR ALL TO authenticated
  USING (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'))
  WITH CHECK (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'));

-- CRM Stages
DROP POLICY IF EXISTS "own stages" ON public.crm_stages;
DROP POLICY IF EXISTS "tenant_crm_stages" ON public.crm_stages;
CREATE POLICY "tenant_crm_stages" ON public.crm_stages FOR ALL TO authenticated
  USING (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'))
  WITH CHECK (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'));

-- CRM Leads
DROP POLICY IF EXISTS "own leads" ON public.crm_leads;
DROP POLICY IF EXISTS "tenant_crm_leads" ON public.crm_leads;
CREATE POLICY "tenant_crm_leads" ON public.crm_leads FOR ALL TO authenticated
  USING (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'))
  WITH CHECK (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'));

-- Digital/Wedding Invites
DROP POLICY IF EXISTS "Owners manage own invites" ON public.wedding_invites;
DROP POLICY IF EXISTS "tenant_wedding_invites" ON public.wedding_invites;
CREATE POLICY "tenant_wedding_invites" ON public.wedding_invites FOR ALL TO authenticated
  USING (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'))
  WITH CHECK (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'));

-- Team Members
DROP POLICY IF EXISTS "Owners manage team members" ON public.team_members;
DROP POLICY IF EXISTS "tenant_team_members" ON public.team_members;
CREATE POLICY "tenant_team_members" ON public.team_members FOR ALL TO authenticated
  USING (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'))
  WITH CHECK (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'));

-- Team Attendance
DROP POLICY IF EXISTS "Owners manage attendance" ON public.team_attendance;
DROP POLICY IF EXISTS "tenant_team_attendance" ON public.team_attendance;
CREATE POLICY "tenant_team_attendance" ON public.team_attendance FOR ALL TO authenticated
  USING (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'))
  WITH CHECK (studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'));

-- Storage Assets
DROP POLICY IF EXISTS "Owners view their assets" ON public.storage_assets;
DROP POLICY IF EXISTS "Owners insert their assets" ON public.storage_assets;
DROP POLICY IF EXISTS "Owners update their assets" ON public.storage_assets;
DROP POLICY IF EXISTS "Owners delete their assets" ON public.storage_assets;
DROP POLICY IF EXISTS "tenant_storage_assets" ON public.storage_assets;
CREATE POLICY "tenant_storage_assets" ON public.storage_assets FOR ALL TO authenticated
  USING (tenant_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'))
  WITH CHECK (tenant_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'));

-- Builder Sites
DROP POLICY IF EXISTS "Owners manage sites" ON public.builder_sites;
DROP POLICY IF EXISTS "tenant_builder_sites" ON public.builder_sites;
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
-- 1. Create SELECT and UPDATE RLS policies on public.studios for tenant member access
DROP POLICY IF EXISTS "tenant_members_read_own_studio" ON public.studios;
DROP POLICY IF EXISTS "tenant_members_update_own_studio" ON public.studios;

DROP POLICY IF EXISTS "tenant_members_read_own_studio" ON public.studios;
CREATE POLICY "tenant_members_read_own_studio" ON public.studios 
  FOR SELECT TO authenticated 
  USING (id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin'));

DROP POLICY IF EXISTS "tenant_members_update_own_studio" ON public.studios;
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
DROP POLICY IF EXISTS "tenant_profiles_read" ON public.profiles;
CREATE POLICY "tenant_profiles_read" ON public.profiles FOR SELECT TO authenticated
  USING ((studio_id = public.current_user_studio_id() OR id = auth.uid() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL);
DROP POLICY IF EXISTS "tenant_profiles_write" ON public.profiles;
CREATE POLICY "tenant_profiles_write" ON public.profiles FOR ALL TO authenticated
  USING ((studio_id = public.current_user_studio_id() OR id = auth.uid() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL)
  WITH CHECK ((studio_id = public.current_user_studio_id() OR id = auth.uid() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL);

-- Projects
DROP POLICY IF EXISTS "tenant_projects" ON public.projects;
DROP POLICY IF EXISTS "tenant_projects" ON public.projects;
CREATE POLICY "tenant_projects" ON public.projects FOR ALL TO authenticated
  USING ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL)
  WITH CHECK ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL);

-- Calendar Events
DROP POLICY IF EXISTS "tenant_calendar_events" ON public.calendar_events;
DROP POLICY IF EXISTS "tenant_calendar_events" ON public.calendar_events;
CREATE POLICY "tenant_calendar_events" ON public.calendar_events FOR ALL TO authenticated
  USING ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL)
  WITH CHECK ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL);

-- Invoices
DROP POLICY IF EXISTS "tenant_invoices" ON public.invoices;
DROP POLICY IF EXISTS "tenant_invoices" ON public.invoices;
CREATE POLICY "tenant_invoices" ON public.invoices FOR ALL TO authenticated
  USING ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL)
  WITH CHECK ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL);

-- Payments
DROP POLICY IF EXISTS "tenant_payments" ON public.payments;
DROP POLICY IF EXISTS "tenant_payments" ON public.payments;
CREATE POLICY "tenant_payments" ON public.payments FOR ALL TO authenticated
  USING ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL)
  WITH CHECK ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL);

-- Gallery Albums
DROP POLICY IF EXISTS "tenant_gallery_albums" ON public.gallery_albums;
DROP POLICY IF EXISTS "tenant_gallery_albums" ON public.gallery_albums;
CREATE POLICY "tenant_gallery_albums" ON public.gallery_albums FOR ALL TO authenticated
  USING ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL)
  WITH CHECK ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL);

-- CRM Tasks
DROP POLICY IF EXISTS "tenant_crm_tasks" ON public.crm_tasks;
DROP POLICY IF EXISTS "tenant_crm_tasks" ON public.crm_tasks;
CREATE POLICY "tenant_crm_tasks" ON public.crm_tasks FOR ALL TO authenticated
  USING ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL)
  WITH CHECK ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL);

-- CRM Pipelines
DROP POLICY IF EXISTS "tenant_crm_pipelines" ON public.crm_pipelines;
DROP POLICY IF EXISTS "tenant_crm_pipelines" ON public.crm_pipelines;
CREATE POLICY "tenant_crm_pipelines" ON public.crm_pipelines FOR ALL TO authenticated
  USING ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL)
  WITH CHECK ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL);

-- CRM Stages
DROP POLICY IF EXISTS "tenant_crm_stages" ON public.crm_stages;
DROP POLICY IF EXISTS "tenant_crm_stages" ON public.crm_stages;
CREATE POLICY "tenant_crm_stages" ON public.crm_stages FOR ALL TO authenticated
  USING ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL)
  WITH CHECK ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL);

-- CRM Leads
DROP POLICY IF EXISTS "tenant_crm_leads" ON public.crm_leads;
DROP POLICY IF EXISTS "tenant_crm_leads" ON public.crm_leads;
CREATE POLICY "tenant_crm_leads" ON public.crm_leads FOR ALL TO authenticated
  USING ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL)
  WITH CHECK ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL);

-- Digital/Wedding Invites
DROP POLICY IF EXISTS "tenant_wedding_invites" ON public.wedding_invites;
DROP POLICY IF EXISTS "tenant_wedding_invites" ON public.wedding_invites;
CREATE POLICY "tenant_wedding_invites" ON public.wedding_invites FOR ALL TO authenticated
  USING ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL)
  WITH CHECK ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL);

-- Team Members
DROP POLICY IF EXISTS "tenant_team_members" ON public.team_members;
DROP POLICY IF EXISTS "tenant_team_members" ON public.team_members;
CREATE POLICY "tenant_team_members" ON public.team_members FOR ALL TO authenticated
  USING ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL)
  WITH CHECK ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL);

-- Team Attendance
DROP POLICY IF EXISTS "tenant_team_attendance" ON public.team_attendance;
DROP POLICY IF EXISTS "tenant_team_attendance" ON public.team_attendance;
CREATE POLICY "tenant_team_attendance" ON public.team_attendance FOR ALL TO authenticated
  USING ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL)
  WITH CHECK ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL);

-- Domains
DROP POLICY IF EXISTS "tenant_domains" ON public.domains;
DROP POLICY IF EXISTS "tenant_domains" ON public.domains;
CREATE POLICY "tenant_domains" ON public.domains FOR ALL TO authenticated
  USING ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL)
  WITH CHECK ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL);

-- Support Tickets
DROP POLICY IF EXISTS "tenant_support_tickets" ON public.support_tickets;
DROP POLICY IF EXISTS "tenant_support_tickets" ON public.support_tickets;
CREATE POLICY "tenant_support_tickets" ON public.support_tickets FOR ALL TO authenticated
  USING ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL)
  WITH CHECK ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL);

-- Subscriptions
DROP POLICY IF EXISTS "tenant_subscriptions" ON public.subscriptions;
DROP POLICY IF EXISTS "tenant_subscriptions" ON public.subscriptions;
CREATE POLICY "tenant_subscriptions" ON public.subscriptions FOR SELECT TO authenticated
  USING ((studio_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL);

-- Storage Assets
DROP POLICY IF EXISTS "tenant_storage_assets" ON public.storage_assets;
DROP POLICY IF EXISTS "tenant_storage_assets" ON public.storage_assets;
CREATE POLICY "tenant_storage_assets" ON public.storage_assets FOR ALL TO authenticated
  USING ((tenant_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL)
  WITH CHECK ((tenant_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL);

-- Builder Sites
DROP POLICY IF EXISTS "tenant_builder_sites" ON public.builder_sites;
DROP POLICY IF EXISTS "tenant_builder_sites" ON public.builder_sites;
CREATE POLICY "tenant_builder_sites" ON public.builder_sites FOR ALL TO authenticated
  USING ((tenant_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL)
  WITH CHECK ((tenant_id = public.current_user_studio_id() OR public.has_role(auth.uid(), 'superadmin')) AND deleted_at IS NULL);


-- 5. Child Table tenant RLS security gates
-- Builder Versions
DROP POLICY IF EXISTS "tenant_builder_versions" ON public.builder_versions;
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
-- Update profiles RLS policy to allow superadmins to query soft-deleted records for auditing/restoring
DROP POLICY IF EXISTS "tenant_profiles_read" ON public.profiles;
DROP POLICY IF EXISTS "tenant_profiles_write" ON public.profiles;

DROP POLICY IF EXISTS "tenant_profiles_read" ON public.profiles;
CREATE POLICY "tenant_profiles_read" ON public.profiles FOR SELECT TO authenticated
  USING ((studio_id = public.current_user_studio_id() OR id = auth.uid() OR public.has_role(auth.uid(), 'superadmin')) AND (deleted_at IS NULL OR public.has_role(auth.uid(), 'superadmin')));

DROP POLICY IF EXISTS "tenant_profiles_write" ON public.profiles;
CREATE POLICY "tenant_profiles_write" ON public.profiles FOR ALL TO authenticated
  USING ((studio_id = public.current_user_studio_id() OR id = auth.uid() OR public.has_role(auth.uid(), 'superadmin')) AND (deleted_at IS NULL OR public.has_role(auth.uid(), 'superadmin')))
  WITH CHECK ((studio_id = public.current_user_studio_id() OR id = auth.uid() OR public.has_role(auth.uid(), 'superadmin')) AND (deleted_at IS NULL OR public.has_role(auth.uid(), 'superadmin')));
