insert into storage.buckets (id, name, public, file_size_limit)
values ('evidences', 'evidences', false, 52428800)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit;

drop policy if exists evidences_select_own on storage.objects;
create policy evidences_select_own on storage.objects
for select
to authenticated
using (
  bucket_id = 'evidences'
  and (storage.foldername(name))[3] = auth.uid()::text
);

drop policy if exists evidences_insert_own on storage.objects;
create policy evidences_insert_own on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'evidences'
  and (storage.foldername(name))[3] = auth.uid()::text
);

drop policy if exists evidences_delete_own on storage.objects;
create policy evidences_delete_own on storage.objects
for delete
to authenticated
using (
  bucket_id = 'evidences'
  and (storage.foldername(name))[3] = auth.uid()::text
);
