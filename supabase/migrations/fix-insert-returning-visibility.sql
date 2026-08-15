-- Root cause of "new row violates row-level security policy" persisting
-- even after organizations_insert was added: Supabase's .insert().select()
-- always does INSERT...RETURNING under the hood, which needs a SELECT-
-- applicable policy to let the inserting user see the row back
-- immediately. The only SELECT policy on organizations (org_admins_all,
-- using is_org_admin(id)) checks for an EXISTING row with that id via a
-- subquery back into organizations itself - a self-referential lookup
-- against the very row being returned, which does not reliably resolve
-- true within the same INSERT...RETURNING statement. Verified by testing:
-- a bare INSERT (no RETURNING) succeeded even without this policy; adding
-- RETURNING made it fail; this new policy (checking the row's own
-- user_id column directly, no subquery needed) fixes it. Already applied
-- live via the Supabase connector.
create policy organizations_select_own on public.organizations
  for select
  using (user_id = auth.uid());

-- Same exact pattern for projects: projects_select's existing policy
-- (is_project_member(id)) subqueries projects itself to find the row's
-- organization_id, which has the identical RETURNING-visibility problem
-- for a project an org admin just created. This uses the new row's own
-- organization_id column directly instead, checked against organizations
-- (a different, already-existing table) - no self-reference.
create policy projects_select_own_org on public.projects
  for select
  using (is_org_admin(organization_id));
