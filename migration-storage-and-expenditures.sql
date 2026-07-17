-- Fix 1: storage.objects had ZERO RLS policies for any bucket, so all
-- writes (documents, site pictures) were silently blocked. Already
-- applied live via the Supabase connector.

create policy "org_members_manage_project_documents"
on storage.objects
for all
using (
  bucket_id = 'project-documents'
  and (storage.foldername(name))[1] in (
    select p.id::text from projects p
    join profiles pr on pr.organization_id = p.organization_id
    where pr.id = auth.uid()
  )
)
with check (
  bucket_id = 'project-documents'
  and (storage.foldername(name))[1] in (
    select p.id::text from projects p
    join profiles pr on pr.organization_id = p.organization_id
    where pr.id = auth.uid()
  )
);

create policy "authenticated_manage_site_pictures"
on storage.objects
for all
using (bucket_id = 'project-site-picture' and auth.role() = 'authenticated')
with check (bucket_id = 'project-site-picture' and auth.role() = 'authenticated');

-- Fix 2: expenditures now track who added them, and support a real
-- evidence (receipt) upload.

alter table expenditures
  add column added_by uuid references auth.users(id) on delete set null,
  add column added_by_name text,
  add column evidence_path text,
  add column evidence_url text;

insert into storage.buckets (id, name, public)
values ('expenditure-evidence', 'expenditure-evidence', true)
on conflict (id) do nothing;

create policy "org_members_manage_expenditure_evidence"
on storage.objects
for all
using (
  bucket_id = 'expenditure-evidence'
  and (storage.foldername(name))[1] in (
    select p.id::text from projects p
    join profiles pr on pr.organization_id = p.organization_id
    where pr.id = auth.uid()
  )
)
with check (
  bucket_id = 'expenditure-evidence'
  and (storage.foldername(name))[1] in (
    select p.id::text from projects p
    join profiles pr on pr.organization_id = p.organization_id
    where pr.id = auth.uid()
  )
);
