-- =====================================================================
-- Migração 0003: buckets e políticas de Storage
-- Os ficheiros ficam no Storage; a base de dados guarda apenas o caminho.
-- =====================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'documentos',
  'documentos',
  false,
  6291456,
  array['application/pdf', 'image/jpeg', 'image/png']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'documentos-uteis',
  'documentos-uteis',
  false,
  20971520,
  array[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'image/jpeg',
    'image/png'
  ]
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- ---------------------------------------------------------------------
-- Bucket "documentos": cada aluno só acede à sua pasta (uid/...)
-- ---------------------------------------------------------------------
drop policy if exists "documentos_storage_select" on storage.objects;
create policy "documentos_storage_select"
on storage.objects for select to authenticated
using (
  bucket_id = 'documentos'
  and (
    public.is_admin()
    or (storage.foldername(name))[1] = auth.uid()::text
  )
);

drop policy if exists "documentos_storage_insert" on storage.objects;
create policy "documentos_storage_insert"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'documentos'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "documentos_storage_update" on storage.objects;
create policy "documentos_storage_update"
on storage.objects for update to authenticated
using (
  bucket_id = 'documentos'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'documentos'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "documentos_storage_admin" on storage.objects;
create policy "documentos_storage_admin"
on storage.objects for all to authenticated
using (bucket_id = 'documentos' and public.is_admin())
with check (bucket_id = 'documentos' and public.is_admin());

-- ---------------------------------------------------------------------
-- Bucket "documentos-uteis": leitura para utilizadores autenticados
-- ---------------------------------------------------------------------
drop policy if exists "documentos_uteis_storage_select" on storage.objects;
create policy "documentos_uteis_storage_select"
on storage.objects for select to authenticated
using (bucket_id = 'documentos-uteis');

drop policy if exists "documentos_uteis_storage_admin" on storage.objects;
create policy "documentos_uteis_storage_admin"
on storage.objects for all to authenticated
using (bucket_id = 'documentos-uteis' and public.is_admin())
with check (bucket_id = 'documentos-uteis' and public.is_admin());
