-- Adds real backing tables for: Team, Documents, Resources, and the
-- Gantt schedule (previously hardcoded JSON / localStorage / no-ops).

-- =========================
-- team_members
-- =========================
create table team_members (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  invited_by uuid references auth.users(id) on delete set null,
  name text,
  email text not null,
  role text,
  phone text,
  status text not null default 'invited' check (status in ('invited', 'active')),
  created_at timestamptz default now()
);

create index idx_team_members_project on team_members(project_id);

alter table team_members enable row level security;

create policy "team_members_org_members" on team_members
  for all using (
    project_id in (
      select p.id from projects p
      join profiles pr on pr.organization_id = p.organization_id
      where pr.id = auth.uid()
    )
  );

-- =========================
-- documents
-- =========================
create table documents (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  uploaded_by uuid references auth.users(id) on delete set null,
  name text not null,
  category text,
  file_path text not null,
  file_url text not null,
  size bigint,
  created_at timestamptz default now()
);

create index idx_documents_project on documents(project_id);

alter table documents enable row level security;

create policy "documents_org_members" on documents
  for all using (
    project_id in (
      select p.id from projects p
      join profiles pr on pr.organization_id = p.organization_id
      where pr.id = auth.uid()
    )
  );

insert into storage.buckets (id, name, public)
values ('project-documents', 'project-documents', true)
on conflict (id) do nothing;

-- =========================
-- resources (materials / equipment / people used on a project)
-- =========================
create sequence resources_resource_id_seq;

create table resources (
  id uuid primary key default gen_random_uuid(),
  resource_id integer not null default nextval('resources_resource_id_seq'), -- stable short id for Gantt binding
  project_id uuid not null references projects(id) on delete cascade,
  name text not null,
  resource_group text,
  rate numeric default 0,
  unit text,
  quantity numeric default 0,
  cost numeric generated always as (rate * quantity) stored,
  created_at timestamptz default now(),
  unique (project_id, resource_id)
);

create index idx_resources_project on resources(project_id);

alter table resources enable row level security;

create policy "resources_org_members" on resources
  for all using (
    project_id in (
      select p.id from projects p
      join profiles pr on pr.organization_id = p.organization_id
      where pr.id = auth.uid()
    )
  );

-- =========================
-- tasks (Gantt chart data, replacing hardcoded/localStorage version)
-- =========================
create sequence tasks_gantt_id_seq;

create table tasks (
  id uuid primary key default gen_random_uuid(),
  gantt_id integer not null default nextval('tasks_gantt_id_seq'), -- stable short id for Gantt binding
  project_id uuid not null references projects(id) on delete cascade,
  parent_gantt_id integer, -- references another task's gantt_id, for subtasks
  name text not null,
  start_date date,
  end_date date,
  duration text,
  progress integer default 0,
  predecessor text,
  notes text,
  resource_ids integer[] default '{}',
  created_at timestamptz default now(),
  unique (project_id, gantt_id)
);

create index idx_tasks_project on tasks(project_id);

alter table tasks enable row level security;

create policy "tasks_org_members" on tasks
  for all using (
    project_id in (
      select p.id from projects p
      join profiles pr on pr.organization_id = p.organization_id
      where pr.id = auth.uid()
    )
  );
