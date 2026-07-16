-- DakiyBuilds reconstructed schema
-- Run this in the Supabase SQL editor of a fresh project.
-- Assumes Supabase's built-in `auth.users` table for authentication.

-- =========================
-- organizations
-- =========================
create table organizations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  email text,
  phone text,
  number_of_staffs integer,
  current_project uuid,
  theme text default 'corporate',
  created_at timestamptz default now()
);

-- =========================
-- profiles (1 profile per auth user)
-- =========================
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  organization_id uuid references organizations(id) on delete cascade,
  full_name text,
  profession text,
  tel text,
  created_at timestamptz default now()
);

-- =========================
-- projects
-- =========================
create table projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  organization_id uuid not null references organizations(id) on delete cascade,
  name text not null,
  location text,
  type text,
  contract_sum numeric,
  start_date date,
  finish_date date,
  new_contract_sum numeric,
  new_finish_date date,
  latest_client_payment numeric,
  client_name text,
  client_phone text,
  client_email text,
  project_description text,
  initial_advance_payment numeric,
  progress integer default 0,
  created_at timestamptz default now()
);

alter table organizations
  add constraint fk_current_project
  foreign key (current_project) references projects(id) on delete set null;

-- =========================
-- projects_plus (revision history: logs each edit to contract sum /
-- finish date / payments made on a project, with a required note)
-- =========================
create table projects_plus (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  new_contract_sum numeric,
  new_finish_date date,
  subsequent_payments numeric,
  description text not null,
  created_at timestamptz default now()
);

-- =========================
-- budgets
-- =========================
create table budgets (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  "Labor" numeric default 0,
  "Material" numeric default 0,
  "Equipment" numeric default 0,
  "Subcontractor" numeric default 0,
  "Others" numeric default 0,
  created_at timestamptz default now()
);

-- =========================
-- expenditures
-- =========================
create table expenditures (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  amount numeric not null,
  category text check (category in ('Labor','Material','Equipment','Subcontractor','Others')),
  description text,
  beneficiary text,
  created_at timestamptz default now()
);

-- =========================
-- logs (site/project logs)
-- =========================
create table logs (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text,
  note text,
  created_at timestamptz default now()
);

-- =========================
-- Indexes for common lookups
-- =========================
create index idx_profiles_org on profiles(organization_id);
create index idx_projects_org on projects(organization_id);
create index idx_projects_plus_project on projects_plus(project_id);
create index idx_budgets_project on budgets(project_id);
create index idx_expenditures_project on expenditures(project_id);
create index idx_logs_project on logs(project_id);

-- =========================
-- Row Level Security
-- =========================
alter table organizations enable row level security;
alter table profiles enable row level security;
alter table projects enable row level security;
alter table projects_plus enable row level security;
alter table budgets enable row level security;
alter table expenditures enable row level security;
alter table logs enable row level security;

-- organizations: owner only
create policy "org_owner_all" on organizations
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- profiles: owner only
create policy "profile_owner_all" on profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

-- projects: members of the same organization
create policy "projects_org_members" on projects
  for all using (
    organization_id in (select organization_id from profiles where id = auth.uid())
  ) with check (
    organization_id in (select organization_id from profiles where id = auth.uid())
  );

-- projects_plus: via parent project's org
create policy "projects_plus_org_members" on projects_plus
  for all using (
    project_id in (
      select p.id from projects p
      join profiles pr on pr.organization_id = p.organization_id
      where pr.id = auth.uid()
    )
  );

-- budgets: via parent project's org
create policy "budgets_org_members" on budgets
  for all using (
    project_id in (
      select p.id from projects p
      join profiles pr on pr.organization_id = p.organization_id
      where pr.id = auth.uid()
    )
  );

-- expenditures: via parent project's org
create policy "expenditures_org_members" on expenditures
  for all using (
    project_id in (
      select p.id from projects p
      join profiles pr on pr.organization_id = p.organization_id
      where pr.id = auth.uid()
    )
  );

-- logs: via parent project's org
create policy "logs_org_members" on logs
  for all using (
    project_id in (
      select p.id from projects p
      join profiles pr on pr.organization_id = p.organization_id
      where pr.id = auth.uid()
    )
  );

-- =========================
-- Storage bucket (run separately or via Supabase dashboard)
-- =========================
insert into storage.buckets (id, name, public)
values ('project-site-picture', 'project-site-picture', true)
on conflict (id) do nothing;
