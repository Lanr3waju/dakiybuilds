-- Sectionalizes resources into Materials / Tools / Others, and tracks
-- who added each entry (denormalized name snapshot, plus a real FK
-- for relational integrity). Already applied live via the Supabase
-- connector; kept here for your migration history records.

alter table resources
  add column added_by uuid references auth.users(id) on delete set null,
  add column added_by_name text;

alter table resources
  add constraint resources_group_check
  check (resource_group in ('Materials', 'Tools', 'Others'));
