-- Loja: bucket de fotos
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('products', 'products', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = excluded.public;

create policy "products bucket: leitura pública" on storage.objects
  for select to anon, authenticated using (bucket_id = 'products');
create policy "products bucket: admin envia" on storage.objects
  for insert to authenticated with check (bucket_id = 'products' and public.is_admin());
create policy "products bucket: admin atualiza" on storage.objects
  for update to authenticated using (bucket_id = 'products' and public.is_admin());
create policy "products bucket: admin apaga" on storage.objects
  for delete to authenticated using (bucket_id = 'products' and public.is_admin());
