-- Update profiles RLS policy to allow superadmins to query soft-deleted records for auditing/restoring
DROP POLICY IF EXISTS "tenant_profiles_read" ON public.profiles;
DROP POLICY IF EXISTS "tenant_profiles_write" ON public.profiles;

CREATE POLICY "tenant_profiles_read" ON public.profiles FOR SELECT TO authenticated
  USING ((studio_id = public.current_user_studio_id() OR id = auth.uid() OR public.has_role(auth.uid(), 'superadmin')) AND (deleted_at IS NULL OR public.has_role(auth.uid(), 'superadmin')));

CREATE POLICY "tenant_profiles_write" ON public.profiles FOR ALL TO authenticated
  USING ((studio_id = public.current_user_studio_id() OR id = auth.uid() OR public.has_role(auth.uid(), 'superadmin')) AND (deleted_at IS NULL OR public.has_role(auth.uid(), 'superadmin')))
  WITH CHECK ((studio_id = public.current_user_studio_id() OR id = auth.uid() OR public.has_role(auth.uid(), 'superadmin')) AND (deleted_at IS NULL OR public.has_role(auth.uid(), 'superadmin')));
