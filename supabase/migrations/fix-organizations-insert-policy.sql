-- org_admins_all (FOR ALL USING (is_org_admin(id))) has always blocked
-- every single organization creation: is_org_admin(id) checks for an
-- EXISTING row in organizations with that id and user_id = auth.uid(),
-- but on INSERT that row doesn't exist yet - the check is checking the
-- row against itself before it exists, which can never be true. No new
-- organization could ever be created via the authenticated client -
-- this has been broken since the granular-permissions migration that
-- introduced org_admins_all, likely never caught because it was never
-- tested against a genuinely fresh signup until now.
--
-- This adds a real INSERT policy: you can create an organization row
-- if you're naming yourself as its owner (user_id = auth.uid()),
-- independent of any pre-existing admin status. org_admins_all is left
-- untouched and still governs SELECT/UPDATE/DELETE - Postgres RLS
-- policies are OR'd together per command, so this is additive, not a
-- replacement.
create policy organizations_insert on public.organizations
  for insert
  with check (user_id = auth.uid());
