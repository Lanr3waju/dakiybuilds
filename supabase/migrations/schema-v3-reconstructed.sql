-- Reconstructed record of what's live in Supabase but was never
-- captured in a migration file - there's a real gap between
-- schema-v2.sql and the actual current database. Everything below
-- already exists live; this file is documentation, not something to
-- run (running it against the live DB would mostly fail on "already
-- exists" errors). If you ever rebuild from schema.sql + schema-v2.sql
-- on a fresh project, this is what's still missing after those two.

-- =========================
-- Granular per-project permissions (replaces the old
-- "any org member sees everything" model from schema.sql/schema-v2.sql)
-- =========================

alter table team_members add column user_id uuid references auth.users(id);
alter table team_members add column permissions jsonb not null default '{}'::jsonb;

-- Checked by every table's RLS policies below. An org admin can do
-- anything on any project in their org; anyone else needs the named
-- permission key set true in their team_members.permissions row for
-- that specific project. See app/components/utils/permissions.js for
-- the full list of permission keys and how roles map to them.
create or replace function is_org_admin(org_id uuid)
returns boolean language sql security definer as $$
  select exists (
    select 1 from organizations where id = org_id and user_id = auth.uid()
  );
$$;

create or replace function is_project_member(target_project_id uuid)
returns boolean language sql security definer as $$
  select
    coalesce((select is_org_admin(p.organization_id) from projects p where p.id = target_project_id), false)
    or exists (
      select 1 from team_members tm
      where tm.project_id = target_project_id
        and tm.user_id = auth.uid()
        and tm.status = 'active'
    );
$$;

create or replace function has_project_permission(target_project_id uuid, permission_key text)
returns boolean language sql security definer as $$
  select
    coalesce((select is_org_admin(p.organization_id) from projects p where p.id = target_project_id), false)
    or exists (
      select 1 from team_members tm
      where tm.project_id = target_project_id
        and tm.user_id = auth.uid()
        and tm.status = 'active'
        and coalesce((tm.permissions ->> permission_key)::boolean, false)
    );
$$;

-- Every RLS policy from schema.sql/schema-v2.sql's "org member sees
-- everything" model has since been replaced with permission-scoped
-- versions. Current policies, table by table (SELECT unless noted):
--   organizations: org_admins_all (ALL, is_org_admin(id)) - members
--     have NO read access to their own org's row at all.
--   profiles: profile_owner_all (ALL, auth.uid() = id)
--   projects: is_project_member(id); INSERT needs is_org_admin;
--     UPDATE/DELETE need settings_manage
--   projects_plus: is_project_member(project_id); INSERT needs settings_manage
--   budgets: budget_view; INSERT/UPDATE need budget_edit
--   expenditures: expenditure_view; INSERT needs expenditure_add;
--     UPDATE/DELETE restricted to org admins only (not expenditure_add) -
--     a deliberate asymmetry: anyone with expenditure_add can log a
--     spend, but only an admin can edit/delete one after the fact.
--   logs: logs_view; INSERT needs logs_add; UPDATE/DELETE allowed for
--     the log's own author OR an org admin
--   tasks: schedule_view; INSERT/UPDATE/DELETE need schedule_edit
--   resources: resources_view; INSERT/UPDATE/DELETE need resources_edit
--   documents: docs_view; INSERT/DELETE need docs_add (no UPDATE policy -
--     documents are add/delete, not edited in place)
--   team_members: team_view; INSERT/UPDATE/DELETE need team_manage
--   ai_summaries / ai_forecasts / ai_chat_messages: ai_view (added this
--     session - see supabase/migrations/ for the exact statements)

-- =========================
-- Milestones on the Gantt chart
-- =========================
alter table tasks add column is_milestone boolean not null default false;

-- Keeps projects.progress as a rollup of the Gantt chart's top-level
-- tasks, instead of being hand-edited - see
-- migration-auto-progress.sql in the repo root for the trigger.

-- =========================
-- Equipment/resource rentals - recurring auto-billing
-- =========================
alter table resources add column rate_period text; -- 'Hour' | 'Day' | 'Week' | 'Month' | 'Year', null = one-off (not a rental)
alter table resources add column rental_start_date date;
alter table resources add column rental_end_date date; -- null = open-ended
alter table resources add column last_billed_at timestamptz;
alter table resources add column is_active boolean not null default true;

create or replace function period_to_interval(period text)
returns interval language sql immutable as $$
  select case period
    when 'Hour' then interval '1 hour'
    when 'Day' then interval '1 day'
    when 'Week' then interval '1 week'
    when 'Month' then interval '1 month'
    when 'Year' then interval '1 year'
    else null
  end;
$$;

-- Runs hourly via pg_cron (see `select * from cron.job` - jobname
-- 'bill-resource-rentals'). For every active, rate_period-having
-- resource whose rental_end_date hasn't passed, works out how many
-- full billing periods have elapsed since last_billed_at and, if >=1,
-- auto-inserts an expenditure AND a log entry for the charge
-- (added_by_name / user_id attributed to "System (automated)" / the
-- project owner), then advances last_billed_at. Also auto-flips
-- is_active to false once rental_end_date has passed. This is why
-- expenditures/logs can appear on a project with no human action -
-- worth knowing before assuming every expenditure/log row was
-- manually entered (relevant to the AI feature's prompts too).
create extension if not exists pg_cron;
select cron.schedule('bill-resource-rentals', '0 * * * *', 'select bill_due_resource_rentals();');

-- =========================
-- Team invite acceptance
-- =========================
-- Invite emails themselves are sent by a Supabase Edge Function
-- (`invite-team-member`, source not in this repo - deployed
-- separately, uses the service-role key server-side to call Supabase
-- Auth's admin API). A `delete-team-member-account` edge function
-- also exists for the same reason (deleting a user's whole auth
-- account, not just their project membership, is admin-only and
-- needs the service role). Neither function's source is checked into
-- this repo - worth pulling down and committing if you want your
-- migration history to be complete.
create or replace function accept_team_invite(target_project_id uuid)
returns jsonb language plpgsql security definer as $$
declare
  caller_email text;
  caller_id uuid;
  org_id uuid;
  matched_count int;
begin
  caller_id := auth.uid();
  select email into caller_email from auth.users where id = caller_id;

  if caller_email is null then
    return jsonb_build_object('success', false, 'error', 'Not authenticated');
  end if;

  update team_members
  set user_id = caller_id, status = 'active'
  where project_id = target_project_id
    and lower(email) = lower(caller_email)
    and status = 'invited';

  get diagnostics matched_count = row_count;

  if matched_count = 0 then
    return jsonb_build_object('success', false, 'error', 'No matching invite found for this account.');
  end if;

  select organization_id into org_id from projects where id = target_project_id;

  return jsonb_build_object('success', true, 'organization_id', org_id);
end;
$$;

-- =========================
-- Misc columns added since schema.sql/schema-v2.sql
-- =========================
alter table projects add column currency text not null default 'USD';
alter table profiles add column current_project_id uuid; -- last-active project, read by fetchCurrentProjectId()
alter table organizations add column founded_year integer;
