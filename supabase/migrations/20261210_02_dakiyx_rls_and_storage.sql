-- =====================================================================
-- DakiyX Marketplace — Row Level Security & Storage Buckets
-- Strictly enforces least-privilege access in Postgres itself.
-- =====================================================================

-- Enable RLS across all DakiyX tables
alter table public.marketplace_accounts enable row level security;
alter table public.marketplace_admin_roles enable row level security;
alter table public.marketplace_admin_permissions enable row level security;
alter table public.marketplace_admin_invitations enable row level security;
alter table public.marketplace_countries enable row level security;
alter table public.marketplace_currencies enable row level security;
alter table public.marketplace_project_categories enable row level security;
alter table public.marketplace_professional_categories enable row level security;
alter table public.marketplace_verification_policies enable row level security;
alter table public.marketplace_platform_settings enable row level security;
alter table public.marketplace_professional_profiles enable row level security;
alter table public.marketplace_professional_credentials enable row level security;
alter table public.marketplace_professional_portfolios enable row level security;
alter table public.marketplace_guest_identities enable row level security;
alter table public.marketplace_guest_access_tokens enable row level security;
alter table public.marketplace_projects enable row level security;
alter table public.marketplace_project_attachments enable row level security;
alter table public.marketplace_proposals enable row level security;
alter table public.marketplace_proposal_attachments enable row level security;
alter table public.marketplace_saved_projects enable row level security;
alter table public.marketplace_contact_releases enable row level security;
alter table public.marketplace_reviews enable row level security;
alter table public.marketplace_reports enable row level security;
alter table public.marketplace_audit_logs enable row level security;
alter table public.marketplace_notifications enable row level security;
alter table public.marketplace_notification_outbox enable row level security;
alter table public.marketplace_analytics_events enable row level security;

-- Reference / Taxonomies: public read of active options; taxonomy admins write
create policy mp_countries_public_read on public.marketplace_countries for select using (true);
create policy mp_countries_admin_write on public.marketplace_countries for all using (public.has_mp_admin_permission('taxonomy.manage'));

create policy mp_currencies_public_read on public.marketplace_currencies for select using (true);
create policy mp_currencies_admin_write on public.marketplace_currencies for all using (public.has_mp_admin_permission('taxonomy.manage'));

create policy mp_proj_cats_public_read on public.marketplace_project_categories for select using (is_active = true or public.has_mp_admin_permission('taxonomy.manage'));
create policy mp_proj_cats_admin_write on public.marketplace_project_categories for all using (public.has_mp_admin_permission('taxonomy.manage'));

create policy mp_pro_cats_public_read on public.marketplace_professional_categories for select using (is_active = true or public.has_mp_admin_permission('taxonomy.manage'));
create policy mp_pro_cats_admin_write on public.marketplace_professional_categories for all using (public.has_mp_admin_permission('taxonomy.manage'));

create policy mp_verif_policies_read on public.marketplace_verification_policies for select using (true);
create policy mp_verif_policies_admin_write on public.marketplace_verification_policies for all using (public.has_mp_admin_permission('settings.manage') or public.has_mp_admin_permission('verification.review'));

create policy mp_settings_admin_all on public.marketplace_platform_settings for all using (public.has_mp_admin_permission('settings.manage'));
create policy mp_settings_public_announcements on public.marketplace_platform_settings for select using (setting_key in ('public_announcement', 'upload_limits'));

-- Accounts: strictly self-read / self-update (account_type cannot escalate to admin!)
create policy mp_accounts_select on public.marketplace_accounts for select using (
  auth.uid() = auth_user_id or public.has_mp_admin_permission('users.manage')
);
create policy mp_accounts_insert on public.marketplace_accounts for insert with check (
  auth.uid() = auth_user_id and account_type in ('client', 'professional')
);
create policy mp_accounts_update_self on public.marketplace_accounts for update using (
  auth.uid() = auth_user_id or public.has_mp_admin_permission('users.manage')
) with check (
  (auth.uid() = auth_user_id and account_type in ('client', 'professional'))
  or public.has_mp_admin_permission('users.manage')
);

-- Admin RBAC tables: never public-readable except own role
create policy mp_admin_roles_select on public.marketplace_admin_roles for select using (
  user_id = auth.uid() or public.is_mp_super_admin()
);
create policy mp_admin_roles_super_write on public.marketplace_admin_roles for all using (public.is_mp_super_admin());

create policy mp_admin_perms_select on public.marketplace_admin_permissions for select using (
  exists (select 1 from public.marketplace_admin_roles r where r.id = role_id and r.user_id = auth.uid())
  or public.is_mp_super_admin()
);
create policy mp_admin_perms_super_write on public.marketplace_admin_permissions for all using (public.is_mp_super_admin());

create policy mp_admin_invites_super_all on public.marketplace_admin_invitations for all using (public.is_mp_super_admin());

-- Professional Profiles: public discovery only for visible + active profiles (no phone/email stored here!)
create policy mp_pro_profiles_select on public.marketplace_professional_profiles for select using (
  (
    profile_visibility = 'public'
    and exists (select 1 from public.marketplace_accounts a where a.id = account_id and a.account_status = 'active')
  )
  or user_id = auth.uid()
  or public.has_mp_admin_permission('users.manage')
  or public.has_mp_admin_permission('verification.review')
);
create policy mp_pro_profiles_insert on public.marketplace_professional_profiles for insert with check (
  user_id = auth.uid() and public.is_mp_active_account()
);
create policy mp_pro_profiles_update on public.marketplace_professional_profiles for update using (
  user_id = auth.uid() or public.has_mp_admin_permission('users.manage') or public.has_mp_admin_permission('verification.review')
);

-- Professional Credentials: owner + verification reviewers ONLY (never public!)
create policy mp_credentials_select on public.marketplace_professional_credentials for select using (
  exists (select 1 from public.marketplace_professional_profiles p where p.id = professional_id and p.user_id = auth.uid())
  or public.has_mp_admin_permission('verification.review')
);
create policy mp_credentials_insert on public.marketplace_professional_credentials for insert with check (
  exists (select 1 from public.marketplace_professional_profiles p where p.id = professional_id and p.user_id = auth.uid())
);
create policy mp_credentials_admin_update on public.marketplace_professional_credentials for update using (
  public.has_mp_admin_permission('verification.review')
);

-- Professional Portfolios
create policy mp_portfolios_select on public.marketplace_professional_portfolios for select using (
  visibility = 'public'
  or exists (select 1 from public.marketplace_professional_profiles p where p.id = professional_id and p.user_id = auth.uid())
  or public.has_mp_admin_permission('users.manage')
);
create policy mp_portfolios_write on public.marketplace_professional_portfolios for all using (
  exists (select 1 from public.marketplace_professional_profiles p where p.id = professional_id and p.user_id = auth.uid())
  or public.has_mp_admin_permission('users.manage')
);

-- Guest identities & tokens: accessed server-side only (service role) or linked authenticated user
create policy mp_guest_identity_linked_read on public.marketplace_guest_identities for select using (
  linked_user_id = auth.uid() or public.has_mp_admin_permission('projects.moderate')
);
create policy mp_guest_tokens_none on public.marketplace_guest_access_tokens for select using (false);

-- Marketplace Projects: public read ONLY for approved published/open/awarded projects
create policy mp_projects_select on public.marketplace_projects for select using (
  (
    moderation_status = 'approved'
    and project_status in ('published', 'open_for_proposals', 'proposal_under_review', 'awarded', 'in_progress', 'completed')
  )
  or client_user_id = auth.uid()
  or public.has_mp_admin_permission('projects.moderate')
);
create policy mp_projects_insert_auth on public.marketplace_projects for insert with check (
  client_user_id = auth.uid() and public.is_mp_active_account()
);
create policy mp_projects_update on public.marketplace_projects for update using (
  client_user_id = auth.uid() or public.has_mp_admin_permission('projects.moderate')
);

-- Project Attachments: public visibility only when project is public; private strictly owner/admin
create policy mp_proj_attachments_select on public.marketplace_project_attachments for select using (
  (
    visibility = 'public'
    and exists (
      select 1 from public.marketplace_projects pr
      where pr.id = project_id
        and pr.moderation_status = 'approved'
        and pr.project_status in ('published', 'open_for_proposals', 'proposal_under_review', 'awarded', 'in_progress', 'completed')
    )
  )
  or exists (
    select 1 from public.marketplace_projects pr
    where pr.id = project_id and (pr.client_user_id = auth.uid() or public.has_mp_admin_permission('projects.moderate'))
  )
);
create policy mp_proj_attachments_write on public.marketplace_project_attachments for all using (
  exists (select 1 from public.marketplace_projects pr where pr.id = project_id and (pr.client_user_id = auth.uid() or public.has_mp_admin_permission('projects.moderate')))
);

-- Proposals: strictly bidder, owning project client, or proposal moderators
create policy mp_proposals_select on public.marketplace_proposals for select using (
  exists (select 1 from public.marketplace_professional_profiles p where p.id = professional_id and p.user_id = auth.uid())
  or exists (select 1 from public.marketplace_projects pr where pr.id = project_id and pr.client_user_id = auth.uid())
  or public.has_mp_admin_permission('proposals.moderate')
);
create policy mp_proposals_insert on public.marketplace_proposals for insert with check (
  exists (
    select 1 from public.marketplace_professional_profiles p
    join public.marketplace_accounts a on a.id = p.account_id
    where p.id = professional_id
      and p.user_id = auth.uid()
      and p.is_profile_complete = true
      and a.account_status = 'active'
  )
  and exists (
    select 1 from public.marketplace_projects pr
    where pr.id = project_id
      and pr.moderation_status = 'approved'
      and pr.project_status in ('published', 'open_for_proposals', 'proposal_under_review')
  )
);
create policy mp_proposals_update on public.marketplace_proposals for update using (
  exists (select 1 from public.marketplace_professional_profiles p where p.id = professional_id and p.user_id = auth.uid())
  or exists (select 1 from public.marketplace_projects pr where pr.id = project_id and pr.client_user_id = auth.uid())
  or public.has_mp_admin_permission('proposals.moderate')
);

create policy mp_prop_attachments_select on public.marketplace_proposal_attachments for select using (
  exists (
    select 1 from public.marketplace_proposals mp
    join public.marketplace_professional_profiles p on p.id = mp.professional_id
    join public.marketplace_projects pr on pr.id = mp.project_id
    where mp.id = proposal_id
      and (p.user_id = auth.uid() or pr.client_user_id = auth.uid() or public.has_mp_admin_permission('proposals.moderate'))
  )
);
create policy mp_prop_attachments_write on public.marketplace_proposal_attachments for all using (
  exists (
    select 1 from public.marketplace_proposals mp
    join public.marketplace_professional_profiles p on p.id = mp.professional_id
    where mp.id = proposal_id and p.user_id = auth.uid()
  )
);

-- Saved Projects
create policy mp_saved_projects_own on public.marketplace_saved_projects for all using (
  exists (select 1 from public.marketplace_professional_profiles p where p.id = professional_id and p.user_id = auth.uid())
);

-- Contact Releases: strictly involved client, winning professional, or audit admin (NEVER public!)
create policy mp_contact_releases_select on public.marketplace_contact_releases for select using (
  client_user_id = auth.uid()
  or exists (select 1 from public.marketplace_professional_profiles p where p.id = professional_id and p.user_id = auth.uid())
  or public.has_mp_admin_permission('audit.read')
);

-- Bidirectional Reviews: published visible publicly; removal only by admin (`reviews.moderate`)
create policy mp_reviews_select on public.marketplace_reviews for select using (
  moderation_status = 'published'
  or reviewer_user_id = auth.uid()
  or public.has_mp_admin_permission('reviews.moderate')
);
create policy mp_reviews_insert on public.marketplace_reviews for insert with check (
  exists (
    select 1 from public.marketplace_contact_releases cr
    left join public.marketplace_professional_profiles p on p.id = cr.professional_id
    where cr.id = contact_release_id
      and (
        (reviewer_role = 'client' and cr.client_user_id = auth.uid() and reviewer_user_id = auth.uid())
        or (reviewer_role = 'professional' and p.user_id = auth.uid() and reviewer_user_id = auth.uid())
      )
  )
);
create policy mp_reviews_admin_moderate on public.marketplace_reviews for update using (
  public.has_mp_admin_permission('reviews.moderate')
);

-- Reports
create policy mp_reports_insert on public.marketplace_reports for insert with check (
  reporter_user_id = auth.uid() or reporter_user_id is null
);
create policy mp_reports_select_and_manage on public.marketplace_reports for all using (
  reporter_user_id = auth.uid() or public.has_mp_admin_permission('reports.manage')
);

-- Audit Logs (append-only; read only for audit admins)
create policy mp_audit_logs_select on public.marketplace_audit_logs for select using (
  public.has_mp_admin_permission('audit.read')
);
create policy mp_audit_logs_insert on public.marketplace_audit_logs for insert with check (
  public.has_mp_admin_permission('audit.read') or auth.uid() is not null
);

-- Notifications & Admin Analytics
create policy mp_notifications_own on public.marketplace_notifications for select using (user_id = auth.uid());
create policy mp_notifications_mark_read on public.marketplace_notifications for update using (user_id = auth.uid());

create policy mp_outbox_admin_none on public.marketplace_notification_outbox for select using (public.is_mp_super_admin());

create policy mp_analytics_admin_only_select on public.marketplace_analytics_events for select using (
  public.has_mp_admin_permission('analytics.read')
);
create policy mp_analytics_insert_public on public.marketplace_analytics_events for insert with check (true);

-- =====================================================================
-- Storage Buckets (Public Media vs Private Verified Docs)
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('marketplace-public-media', 'marketplace-public-media', true, 5242880, array['image/jpeg','image/png','image/webp']::text[]),
  ('marketplace-private-docs', 'marketplace-private-docs', false, 20971520, array['application/pdf','image/jpeg','image/png','image/webp','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/msword','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','image/vnd.dwg','application/acad','application/dxf']::text[])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists mp_public_media_read on storage.objects;
create policy mp_public_media_read on storage.objects for select
  using (bucket_id = 'marketplace-public-media');

drop policy if exists mp_public_media_auth_upload on storage.objects;
create policy mp_public_media_auth_upload on storage.objects for insert
  with check (bucket_id = 'marketplace-public-media' and auth.role() = 'authenticated');

drop policy if exists mp_public_media_owner_delete on storage.objects;
create policy mp_public_media_owner_delete on storage.objects for delete
  using (bucket_id = 'marketplace-public-media' and (owner = auth.uid() or public.has_mp_admin_permission('projects.moderate')));

drop policy if exists mp_private_docs_owner_or_admin_select on storage.objects;
create policy mp_private_docs_owner_or_admin_select on storage.objects for select
  using (
    bucket_id = 'marketplace-private-docs'
    and (
      owner = auth.uid()
      or public.has_mp_admin_permission('verification.review')
      or public.has_mp_admin_permission('projects.moderate')
      or public.has_mp_admin_permission('proposals.moderate')
    )
  );

drop policy if exists mp_private_docs_auth_upload on storage.objects;
create policy mp_private_docs_auth_upload on storage.objects for insert
  with check (bucket_id = 'marketplace-private-docs' and auth.role() = 'authenticated');
