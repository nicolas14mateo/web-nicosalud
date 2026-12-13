begin;
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('site-images','site-images',true,900000,array['image/webp']);
create policy site_image_upload on storage.objects for insert to authenticated
with check (bucket_id='site-images' and name ~ '^[a-f0-9-]{36}\.webp$'
and (auth.jwt()->'app_metadata'->>'nico_role') in ('owner','admin','editor'));
create policy site_image_library on storage.objects for select to authenticated
using (bucket_id='site-images' and (auth.jwt()->'app_metadata'->>'nico_role') in ('owner','admin','editor'));
commit;
