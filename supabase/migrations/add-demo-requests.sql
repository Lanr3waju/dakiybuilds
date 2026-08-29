-- Landing page lead capture: gives dakiyBuilds its own permanent
-- record of demo requests instead of relying solely on Formspree's
-- inbox. Written by the /api/demo-request route using the service
-- role key (public form, no logged-in user, so no RLS angle to key
-- off - same reasoning as the existing cron routes).

create table public.demo_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  interest text not null check (interest in ('demo', 'beta', 'waitlist')),
  source text,
  status text not null default 'new' check (status in ('new', 'contacted', 'converted', 'dismissed')),
  created_at timestamptz not null default now()
);

alter table public.demo_requests enable row level security;

-- Intentionally no select/insert policies: this table is written
-- only by the API route via the service role key, which bypasses
-- RLS. No anon or authenticated-user access is granted.

create index demo_requests_created_at_idx
  on public.demo_requests (created_at desc);
