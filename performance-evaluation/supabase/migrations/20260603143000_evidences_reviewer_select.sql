drop policy if exists evidences_select_reviewer_same_school on storage.objects;

create policy evidences_select_reviewer_same_school on storage.objects
for select to authenticated
using (
  bucket_id = 'evidences'
  and exists (
    select 1
    from public.app_users u
    where u.id = auth.uid()
      and u.is_active = true
      and u.role in ('center_reviewer', 'office_reviewer', 'leader', 'admin')
      and u.school_key = (storage.foldername(name))[1]
  )
);
