-- AI Insights feature (forecasts, cron-generated summaries, chatbot).
-- Already applied live via the Supabase connector.

alter table public.organizations add column if not exists holiday_country text;

create table public.ai_summaries (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  period text not null check (period in ('daily', 'weekly')),
  period_date date not null,
  content text not null,
  created_at timestamptz not null default now(),
  unique (project_id, period, period_date)
);

alter table public.ai_summaries enable row level security;

create policy ai_summaries_select on public.ai_summaries
  for select using (has_project_permission(project_id, 'ai_view'));

create index ai_summaries_project_period_idx
  on public.ai_summaries (project_id, period, period_date desc);

create table public.ai_forecasts (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  horizon text not null check (horizon in ('day', 'week', 'month', 'year', 'project')),
  content jsonb not null,
  requested_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.ai_forecasts enable row level security;

create policy ai_forecasts_select on public.ai_forecasts
  for select using (has_project_permission(project_id, 'ai_view'));

create policy ai_forecasts_insert on public.ai_forecasts
  for insert with check (has_project_permission(project_id, 'ai_view'));

create index ai_forecasts_project_horizon_idx
  on public.ai_forecasts (project_id, horizon, created_at desc);

create table public.ai_chat_messages (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

alter table public.ai_chat_messages enable row level security;

create policy ai_chat_messages_select on public.ai_chat_messages
  for select using (
    has_project_permission(project_id, 'ai_view') and user_id = auth.uid()
  );

create policy ai_chat_messages_insert on public.ai_chat_messages
  for insert with check (
    has_project_permission(project_id, 'ai_view') and user_id = auth.uid()
  );

create index ai_chat_messages_project_user_idx
  on public.ai_chat_messages (project_id, user_id, created_at);
