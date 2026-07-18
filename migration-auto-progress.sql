-- Makes the Gantt schedule the source of truth for project progress.
-- Already applied live via the Supabase connector.

create or replace function recalculate_project_progress()
returns trigger
language plpgsql
security definer
as $$
declare
  target_project_id uuid;
  avg_progress numeric;
begin
  target_project_id := coalesce(new.project_id, old.project_id);

  select coalesce(round(avg(t.progress)), 0)
  into avg_progress
  from tasks t
  where t.project_id = target_project_id
    and t.gantt_id not in (
      select distinct parent_gantt_id from tasks
      where parent_gantt_id is not null and project_id = target_project_id
    );

  update projects set progress = avg_progress where id = target_project_id;

  return coalesce(new, old);
end;
$$;

create trigger tasks_update_project_progress
after insert or update or delete on tasks
for each row execute function recalculate_project_progress();
