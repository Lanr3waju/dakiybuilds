-- =====================================================================
-- DakiyX Global Construction Services Marketplace — Stage 3 Schema
-- Cleanly namespaced (`marketplace_*`) alongside DakiyBuilds PM tables.
-- =====================================================================

-- 1. Identity & Administrative RBAC
create table if not exists public.marketplace_accounts (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique not null references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  phone text,
  account_type text not null check (account_type in ('client', 'professional', 'admin')),
  account_status text not null default 'active' check (account_status in ('active', 'suspended', 'deactivated', 'deleted')),
  country char(2) not null default 'US',
  state_province text,
  city text,
  timezone text,
  preferred_currency char(3) not null default 'USD',
  rating_avg numeric(3,2) not null default 0.00,
  rating_count integer not null default 0,
  status_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.marketplace_admin_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique not null references auth.users(id) on delete cascade,
  role_name text not null check (role_name in ('super_admin', 'admin')),
  is_active boolean not null default true,
  assigned_by uuid references auth.users(id),
  assigned_at timestamptz not null default now()
);

create table if not exists public.marketplace_admin_permissions (
  id uuid primary key default gen_random_uuid(),
  role_id uuid not null references public.marketplace_admin_roles(id) on delete cascade,
  permission_key text not null check (permission_key in (
    'verification.review',
    'projects.moderate',
    'proposals.moderate',
    'reports.manage',
    'reviews.moderate',
    'users.manage',
    'taxonomy.manage',
    'analytics.read',
    'audit.read',
    'settings.manage',
    'admins.manage'
  )),
  unique (role_id, permission_key)
);

create table if not exists public.marketplace_admin_invitations (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  role_name text not null check (role_name in ('admin')),
  permission_keys jsonb not null default '[]'::jsonb,
  invited_by uuid not null references auth.users(id),
  invitation_token_hash text not null unique,
  expires_at timestamptz not null,
  accepted_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

-- 2. Dynamic Global Reference & Taxonomies
create table if not exists public.marketplace_countries (
  code char(2) primary key,
  name text not null,
  default_currency char(3) not null,
  phone_dial_code text not null,
  is_active boolean not null default true
);

create table if not exists public.marketplace_currencies (
  code char(3) primary key,
  name text not null,
  symbol text not null,
  is_active boolean not null default true
);

create table if not exists public.marketplace_project_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  parent_id uuid references public.marketplace_project_categories(id) on delete set null,
  description text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.marketplace_professional_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  description text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.marketplace_verification_policies (
  id uuid primary key default gen_random_uuid(),
  professional_category_id uuid unique not null references public.marketplace_professional_categories(id) on delete cascade,
  required_credential_types jsonb not null default '["license"]'::jsonb,
  min_required_count integer not null default 1 check (min_required_count >= 1),
  policy_notes text,
  updated_at timestamptz not null default now()
);

create table if not exists public.marketplace_platform_settings (
  id uuid primary key default gen_random_uuid(),
  setting_key text unique not null,
  setting_value jsonb not null default '{}'::jsonb,
  updated_by uuid references auth.users(id),
  updated_at timestamptz not null default now()
);

-- 3. Professional Profiles, Credentials & Portfolios
create table if not exists public.marketplace_professional_profiles (
  id uuid primary key default gen_random_uuid(),
  account_id uuid unique not null references public.marketplace_accounts(id) on delete cascade,
  user_id uuid unique not null references auth.users(id) on delete cascade,
  slug text unique not null,
  profile_entity_type text not null default 'individual' check (profile_entity_type in ('individual', 'company')),
  display_name text not null,
  business_name text,
  representative_name text,
  avatar_path text,
  category_id uuid references public.marketplace_professional_categories(id) on delete set null,
  specialisations jsonb not null default '[]'::jsonb,
  skills jsonb not null default '[]'::jsonb,
  languages jsonb not null default '[]'::jsonb,
  education text,
  qualifications text,
  regulatory_body text,
  registration_number text,
  experience_years integer not null default 0 check (experience_years >= 0),
  biography text,
  country char(2) not null,
  state_province text,
  city text,
  service_areas jsonb not null default '[]'::jsonb,
  verification_status text not null default 'unverified' check (verification_status in ('unverified', 'under_review', 'verified', 'rejected', 'revoked')),
  verification_notes text,
  verified_at timestamptz,
  verified_by uuid references auth.users(id),
  profile_visibility text not null default 'public' check (profile_visibility in ('public', 'hidden')),
  is_profile_complete boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.marketplace_professional_credentials (
  id uuid primary key default gen_random_uuid(),
  professional_id uuid not null references public.marketplace_professional_profiles(id) on delete cascade,
  credential_type text not null check (credential_type in (
    'degree',
    'diploma',
    'license',
    'registration_certificate',
    'trade_certification',
    'company_registration',
    'other'
  )),
  title text not null,
  issuing_body text not null,
  country char(2) not null,
  registration_number text,
  issue_date date,
  expiry_date date,
  document_path text not null,
  verification_status text not null default 'under_review' check (verification_status in ('under_review', 'approved', 'rejected', 'info_requested', 'revoked')),
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  rejection_reason text,
  verification_notes text,
  evidence_checked text,
  submitted_at timestamptz not null default now()
);

create table if not exists public.marketplace_professional_portfolios (
  id uuid primary key default gen_random_uuid(),
  professional_id uuid not null references public.marketplace_professional_profiles(id) on delete cascade,
  title text not null,
  description text,
  project_category_id uuid references public.marketplace_project_categories(id) on delete set null,
  location text,
  completion_date date,
  media_paths jsonb not null default '[]'::jsonb,
  visibility text not null default 'public' check (visibility in ('public', 'private')),
  created_at timestamptz not null default now()
);

-- 4. Guest Identities, Access Tokens & Projects
create table if not exists public.marketplace_guest_identities (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  organisation_name text,
  email text not null,
  phone text not null,
  country char(2) not null default 'US',
  verification_status text not null default 'pending' check (verification_status in ('pending', 'verified')),
  otp_hash text,
  otp_expires_at timestamptz,
  otp_attempts integer not null default 0,
  rating_avg numeric(3,2) not null default 0.00,
  rating_count integer not null default 0,
  linked_user_id uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.marketplace_guest_access_tokens (
  id uuid primary key default gen_random_uuid(),
  guest_identity_id uuid not null references public.marketplace_guest_identities(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.marketplace_projects (
  id uuid primary key default gen_random_uuid(),
  reference_code text unique not null,
  client_user_id uuid references auth.users(id),
  guest_identity_id uuid references public.marketplace_guest_identities(id),
  title text not null,
  slug text unique not null,
  description text not null,
  work_required text,
  specifications text,
  materials_labor_notes text,
  category_id uuid not null references public.marketplace_project_categories(id),
  country char(2) not null,
  state_province text,
  city text,
  locality text,
  street_address text,
  latitude numeric(9,6),
  longitude numeric(9,6),
  budget_min numeric(14,2),
  budget_max numeric(14,2),
  budget_currency char(3) not null default 'USD',
  budget_type text not null check (budget_type in ('range', 'fixed', 'negotiable', 'undetermined')),
  timeline text not null check (timeline in (
    'immediately',
    'within_two_weeks',
    'within_one_month',
    'within_three_months',
    'flexible',
    'specific_date'
  )),
  commencement_date date,
  expected_duration text,
  project_status text not null default 'pending_moderation' check (project_status in (
    'draft',
    'pending_moderation',
    'published',
    'open_for_proposals',
    'proposal_under_review',
    'awarded',
    'in_progress',
    'completed',
    'cancelled',
    'rejected',
    'expired',
    'archived'
  )),
  moderation_status text not null default 'pending' check (moderation_status in (
    'pending',
    'approved',
    'rejected',
    'removed',
    'flagged_suspicious'
  )),
  moderation_reason text,
  moderated_by uuid references auth.users(id),
  moderated_at timestamptz,
  proposal_count integer not null default 0,
  view_count integer not null default 0,
  published_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (client_user_id is not null or guest_identity_id is not null)
);

create table if not exists public.marketplace_project_attachments (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.marketplace_projects(id) on delete cascade,
  file_path text not null,
  file_name text not null,
  mime_type text not null,
  file_size bigint not null check (file_size > 0),
  attachment_kind text not null check (attachment_kind in (
    'photo',
    'architectural_drawing',
    'structural_drawing',
    'boq',
    'pdf',
    'other'
  )),
  visibility text not null check (visibility in ('public', 'private')),
  uploaded_at timestamptz not null default now()
);

-- 5. Proposals, Saved Projects & Authorised Contact Releases
create table if not exists public.marketplace_proposals (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.marketplace_projects(id) on delete cascade,
  professional_id uuid not null references public.marketplace_professional_profiles(id) on delete cascade,
  proposed_price numeric(14,2) not null check (proposed_price >= 0),
  currency char(3) not null,
  estimated_duration text not null,
  commencement_date date,
  methodology text not null,
  scope_of_work text not null,
  relevant_experience text,
  intro_message text not null,
  portfolio_item_ids jsonb not null default '[]'::jsonb,
  proposal_status text not null default 'submitted' check (proposal_status in (
    'draft',
    'submitted',
    'viewed',
    'under_review',
    'shortlisted',
    'accepted',
    'rejected',
    'withdrawn',
    'not_selected',
    'expired',
    'removed_by_admin'
  )),
  status_history jsonb not null default '[]'::jsonb,
  admin_removal_reason text,
  submitted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists idx_mp_one_active_proposal_per_pro
  on public.marketplace_proposals (project_id, professional_id)
  where proposal_status not in ('withdrawn', 'rejected', 'expired', 'removed_by_admin');

create unique index if not exists idx_mp_one_accepted_proposal_per_project
  on public.marketplace_proposals (project_id)
  where proposal_status = 'accepted';

create table if not exists public.marketplace_proposal_attachments (
  id uuid primary key default gen_random_uuid(),
  proposal_id uuid not null references public.marketplace_proposals(id) on delete cascade,
  file_path text not null,
  file_name text not null,
  mime_type text not null,
  file_size bigint not null check (file_size > 0),
  uploaded_at timestamptz not null default now()
);

create table if not exists public.marketplace_saved_projects (
  id uuid primary key default gen_random_uuid(),
  professional_id uuid not null references public.marketplace_professional_profiles(id) on delete cascade,
  project_id uuid not null references public.marketplace_projects(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (professional_id, project_id)
);

create table if not exists public.marketplace_contact_releases (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.marketplace_projects(id) on delete cascade,
  proposal_id uuid unique not null references public.marketplace_proposals(id) on delete restrict,
  client_user_id uuid references auth.users(id),
  guest_identity_id uuid references public.marketplace_guest_identities(id),
  professional_id uuid not null references public.marketplace_professional_profiles(id),
  client_contact_snapshot jsonb not null,
  professional_contact_snapshot jsonb not null,
  award_status text not null default 'active' check (award_status in ('active', 'reversed', 'cancelled')),
  release_reason text not null default 'project_awarded',
  released_at timestamptz not null default now()
);

create unique index if not exists idx_mp_one_active_contact_release_per_project
  on public.marketplace_contact_releases (project_id)
  where award_status = 'active';

-- 6. Bidirectional Ratings & Reviews (Clients <-> Professionals, Admin Moderated)
create table if not exists public.marketplace_reviews (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.marketplace_projects(id) on delete cascade,
  contact_release_id uuid not null references public.marketplace_contact_releases(id) on delete cascade,
  reviewer_user_id uuid references auth.users(id),
  reviewer_guest_identity_id uuid references public.marketplace_guest_identities(id),
  reviewer_role text not null check (reviewer_role in ('client', 'professional')),
  reviewee_user_id uuid references auth.users(id),
  reviewee_guest_identity_id uuid references public.marketplace_guest_identities(id),
  reviewee_professional_id uuid references public.marketplace_professional_profiles(id),
  rating smallint not null check (rating between 1 and 5),
  communication_rating smallint check (communication_rating between 1 and 5),
  timeliness_rating smallint check (timeliness_rating between 1 and 5),
  quality_rating smallint check (quality_rating between 1 and 5),
  title text,
  comment text not null,
  moderation_status text not null default 'published' check (moderation_status in ('published', 'removed_by_admin')),
  removed_by uuid references auth.users(id),
  removal_reason text,
  removed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (contact_release_id, reviewer_role)
);

-- 7. Moderation Reports, Audit Logs, Notifications & Admin-Only Analytics
create table if not exists public.marketplace_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_user_id uuid references auth.users(id),
  reporter_email text,
  reported_entity_type text not null check (reported_entity_type in ('professional', 'client', 'project', 'proposal', 'review')),
  reported_entity_id uuid not null,
  reason text not null check (reason in (
    'suspicious_professional',
    'fraudulent_project',
    'misleading_qualifications',
    'spam',
    'inappropriate_content',
    'harassment',
    'fake_portfolio',
    'other'
  )),
  description text not null,
  report_status text not null default 'open' check (report_status in (
    'open',
    'under_investigation',
    'action_required',
    'resolved',
    'dismissed'
  )),
  assigned_admin_id uuid references auth.users(id),
  resolution_notes text,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

create table if not exists public.marketplace_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id),
  actor_role text not null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  previous_state jsonb,
  new_state jsonb,
  reason text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.marketplace_notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  guest_identity_id uuid references public.marketplace_guest_identities(id) on delete cascade,
  notification_type text not null,
  title text not null,
  message text not null,
  link_url text,
  read_at timestamptz,
  created_at timestamptz not null default now(),
  check (user_id is not null or guest_identity_id is not null)
);

create table if not exists public.marketplace_notification_outbox (
  id uuid primary key default gen_random_uuid(),
  dedupe_key text unique,
  recipient_email text not null,
  notification_type text not null,
  subject text not null,
  html_body text not null,
  status text not null default 'pending' check (status in ('pending', 'sent', 'failed')),
  attempts integer not null default 0,
  last_error text,
  next_retry_at timestamptz not null default now(),
  sent_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.marketplace_analytics_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null,
  entity_type text,
  entity_id uuid,
  user_id uuid references auth.users(id),
  country char(2),
  category_slug text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  referrer text,
  session_hash text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Indexes for fast discovery, filtering & admin analytics
create index if not exists idx_mp_projects_public_browse
  on public.marketplace_projects (project_status, moderation_status, country, category_id, created_at desc);
create index if not exists idx_mp_projects_city_region
  on public.marketplace_projects (country, state_province, city);
create index if not exists idx_mp_pro_profiles_browse
  on public.marketplace_professional_profiles (profile_visibility, verification_status, country, category_id);
create index if not exists idx_mp_proposals_project
  on public.marketplace_proposals (project_id, proposal_status, created_at desc);
create index if not exists idx_mp_proposals_pro
  on public.marketplace_proposals (professional_id, proposal_status, created_at desc);
create index if not exists idx_mp_reviews_reviewee_user
  on public.marketplace_reviews (reviewee_user_id, moderation_status, created_at desc);
create index if not exists idx_mp_reviews_reviewee_pro
  on public.marketplace_reviews (reviewee_professional_id, moderation_status, created_at desc);
create index if not exists idx_mp_analytics_type_created
  on public.marketplace_analytics_events (event_type, created_at desc);
create index if not exists idx_mp_audit_logs_created
  on public.marketplace_audit_logs (created_at desc);
create index if not exists idx_mp_notifications_user_unread
  on public.marketplace_notifications (user_id, read_at, created_at desc);

-- =====================================================================
-- Integrity Triggers & Security Functions
-- =====================================================================

-- Prevent ANY update or delete on marketplace_audit_logs (append-only)
create or replace function public.prevent_mp_audit_log_mutation()
returns trigger language plpgsql as $$
begin
  raise exception 'marketplace_audit_logs is append-only and cannot be modified or deleted';
end;
$$;

drop trigger if exists trg_mp_audit_logs_immutable on public.marketplace_audit_logs;
create trigger trg_mp_audit_logs_immutable
  before update or delete on public.marketplace_audit_logs
  for each row execute function public.prevent_mp_audit_log_mutation();

-- Keep account rating aggregates synchronized on review write / moderation
create or replace function public.sync_mp_rating_aggregates()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  target_user uuid;
  target_guest uuid;
begin
  target_user := coalesce(new.reviewee_user_id, old.reviewee_user_id);
  target_guest := coalesce(new.reviewee_guest_identity_id, old.reviewee_guest_identity_id);

  if target_user is not null then
    update public.marketplace_accounts
    set
      rating_avg = coalesce((
        select round(avg(rating)::numeric, 2)
        from public.marketplace_reviews
        where reviewee_user_id = target_user and moderation_status = 'published'
      ), 0.00),
      rating_count = (
        select count(*)::int
        from public.marketplace_reviews
        where reviewee_user_id = target_user and moderation_status = 'published'
      ),
      updated_at = now()
    where auth_user_id = target_user;
  end if;

  if target_guest is not null then
    update public.marketplace_guest_identities
    set
      rating_avg = coalesce((
        select round(avg(rating)::numeric, 2)
        from public.marketplace_reviews
        where reviewee_guest_identity_id = target_guest and moderation_status = 'published'
      ), 0.00),
      rating_count = (
        select count(*)::int
        from public.marketplace_reviews
        where reviewee_guest_identity_id = target_guest and moderation_status = 'published'
      )
    where id = target_guest;
  end if;

  return coalesce(new, old);
end;
$$;

drop trigger if exists trg_mp_sync_ratings on public.marketplace_reviews;
create trigger trg_mp_sync_ratings
  after insert or update or delete on public.marketplace_reviews
  for each row execute function public.sync_mp_rating_aggregates();

-- Sync proposal_count cleanly on marketplace_projects
create or replace function public.sync_mp_project_proposal_count()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  pid uuid;
begin
  pid := coalesce(new.project_id, old.project_id);
  update public.marketplace_projects
  set proposal_count = (
    select count(*)::int from public.marketplace_proposals
    where project_id = pid
      and proposal_status not in ('draft', 'withdrawn', 'removed_by_admin')
  )
  where id = pid;
  return coalesce(new, old);
end;
$$;

drop trigger if exists trg_mp_sync_proposal_count on public.marketplace_proposals;
create trigger trg_mp_sync_proposal_count
  after insert or update or delete on public.marketplace_proposals
  for each row execute function public.sync_mp_project_proposal_count();

-- Authorization Helper Functions (Server/RLS Verified)
create or replace function public.is_mp_super_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.marketplace_admin_roles
    where user_id = auth.uid()
      and role_name = 'super_admin'
      and is_active = true
  );
$$;

create or replace function public.has_mp_admin_permission(perm text)
returns boolean language sql stable security definer set search_path = public as $$
  select
    public.is_mp_super_admin()
    or exists (
      select 1
      from public.marketplace_admin_roles r
      join public.marketplace_admin_permissions p on p.role_id = r.id
      where r.user_id = auth.uid()
        and r.is_active = true
        and p.permission_key = perm
    );
$$;

create or replace function public.is_mp_active_account()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.marketplace_accounts
    where auth_user_id = auth.uid()
      and account_status = 'active'
  );
$$;

-- Policy-driven Verification Evaluation RPC
-- Approving 1 document never auto-verifies a professional unless policy requirements are satisfied.
create or replace function public.evaluate_mp_professional_verification(p_professional_id uuid)
returns text language plpgsql security definer set search_path = public as $$
declare
  prof record;
  pol record;
  approved_types text[];
  required_types text[];
  req_type text;
  all_met boolean := true;
begin
  select * into prof from public.marketplace_professional_profiles where id = p_professional_id;
  if not found then
    return 'unverified';
  end if;

  if prof.verification_status = 'revoked' then
    return 'revoked';
  end if;

  select * into pol from public.marketplace_verification_policies where professional_category_id = prof.category_id;

  select coalesce(array_agg(credential_type), '{}') into approved_types
  from public.marketplace_professional_credentials
  where professional_id = p_professional_id and verification_status = 'approved';

  if pol is null then
    -- Default fallback requires at least 1 approved credential
    if coalesce(array_length(approved_types, 1), 0) >= 1 then
      update public.marketplace_professional_profiles set verification_status = 'verified', verified_at = coalesce(verified_at, now()), updated_at = now() where id = p_professional_id;
      return 'verified';
    end if;
    return prof.verification_status;
  end if;

  select array_agg(elem::text) into required_types
  from jsonb_array_elements_text(pol.required_credential_types) as elem;

  if coalesce(array_length(approved_types, 1), 0) < pol.min_required_count then
    all_met := false;
  elsif required_types is not null then
    foreach req_type in array required_types loop
      if not (req_type = any(approved_types)) then
        all_met := false;
      end if;
    end loop;
  end if;

  if all_met then
    update public.marketplace_professional_profiles set verification_status = 'verified', verified_at = coalesce(verified_at, now()), updated_at = now() where id = p_professional_id;
    return 'verified';
  end if;

  return prof.verification_status;
end;
$$;

-- Atomic 2-Step Proposal Award + Contact Release Transaction
create or replace function public.award_mp_proposal(
  p_project_id uuid,
  p_proposal_id uuid,
  p_actor_user_id uuid default null,
  p_actor_guest_identity_id uuid default null
)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  proj record;
  prop record;
  pro_acc record;
  client_snap jsonb;
  pro_snap jsonb;
  release_row_id uuid;
begin
  -- Lock project row strictly to prevent race conditions / double awards
  select * into proj from public.marketplace_projects where id = p_project_id for update;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'Project not found');
  end if;

  -- Ownership authorization check
  if not (
    (p_actor_user_id is not null and proj.client_user_id = p_actor_user_id)
    or (p_actor_guest_identity_id is not null and proj.guest_identity_id = p_actor_guest_identity_id)
  ) then
    return jsonb_build_object('ok', false, 'error', 'Unauthorized to award this project');
  end if;

  if proj.project_status not in ('published', 'open_for_proposals', 'proposal_under_review') then
    return jsonb_build_object('ok', false, 'error', 'Project is not in an awardable status');
  end if;

  select * into prop from public.marketplace_proposals where id = p_proposal_id and project_id = p_project_id for update;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'Proposal not found for this project');
  end if;

  if prop.proposal_status not in ('submitted', 'viewed', 'under_review', 'shortlisted') then
    return jsonb_build_object('ok', false, 'error', 'Proposal cannot be awarded in its current state');
  end if;

  -- Gather verified contact snapshots for release
  if proj.client_user_id is not null then
    select jsonb_build_object('name', full_name, 'email', email, 'phone', coalesce(phone, ''), 'country', country)
    into client_snap from public.marketplace_accounts where auth_user_id = proj.client_user_id;
  else
    select jsonb_build_object('name', full_name, 'organisation', organisation_name, 'email', email, 'phone', phone, 'country', country)
    into client_snap from public.marketplace_guest_identities where id = proj.guest_identity_id;
  end if;

  select p.*, a.email as account_email, a.phone as account_phone
  into pro_acc
  from public.marketplace_professional_profiles p
  join public.marketplace_accounts a on a.id = p.account_id
  where p.id = prop.professional_id;

  pro_snap := jsonb_build_object(
    'display_name', pro_acc.display_name,
    'business_name', pro_acc.business_name,
    'email', pro_acc.account_email,
    'phone', coalesce(pro_acc.account_phone, ''),
    'country', pro_acc.country,
    'city', coalesce(pro_acc.city, '')
  );

  update public.marketplace_proposals
  set proposal_status = 'accepted',
      status_history = status_history || jsonb_build_array(jsonb_build_object('status', 'accepted', 'at', now())),
      updated_at = now()
  where id = p_proposal_id;

  update public.marketplace_proposals
  set proposal_status = 'not_selected',
      status_history = status_history || jsonb_build_array(jsonb_build_object('status', 'not_selected', 'at', now())),
      updated_at = now()
  where project_id = p_project_id
    and id <> p_proposal_id
    and proposal_status in ('submitted', 'viewed', 'under_review', 'shortlisted', 'draft');

  update public.marketplace_projects
  set project_status = 'awarded', updated_at = now()
  where id = p_project_id;

  insert into public.marketplace_contact_releases (
    project_id, proposal_id, client_user_id, guest_identity_id, professional_id,
    client_contact_snapshot, professional_contact_snapshot, award_status, release_reason
  ) values (
    p_project_id, p_proposal_id, proj.client_user_id, proj.guest_identity_id, prop.professional_id,
    coalesce(client_snap, '{}'::jsonb), coalesce(pro_snap, '{}'::jsonb), 'active', 'project_awarded'
  ) returning id into release_row_id;

  insert into public.marketplace_notifications (user_id, notification_type, title, message, link_url)
  values (
    pro_acc.user_id,
    'proposal_awarded',
    'Proposal Awarded: ' || proj.title,
    'Your proposal was selected. Client contact details are now unlocked in your portal.',
    '/professional/proposals/' || p_proposal_id::text
  );

  insert into public.marketplace_audit_logs (actor_id, actor_role, action, entity_type, entity_id, new_state, reason)
  values (
    p_actor_user_id,
    case when p_actor_user_id is not null then 'client' else 'guest_client' end,
    'project.awarded',
    'marketplace_projects',
    p_project_id,
    jsonb_build_object('proposal_id', p_proposal_id, 'contact_release_id', release_row_id),
    'Explicit client award confirmation'
  );

  return jsonb_build_object('ok', true, 'contact_release_id', release_row_id);
end;
$$;
