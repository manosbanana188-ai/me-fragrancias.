-- Configuração inicial da ME Fragrâncias para um banco novo.
insert into public.settings (id, store_name, slogan, whatsapp_number, logo_url, instagram, announcement)
values (1, 'ME Fragrâncias', 'Perfumes árabes e importados', '', '/logo-wide.png', 'me.duasessenciasperfumes',
  'PERFUMARIA ÁRABE E IMPORTADA | CONSULTE A ENTREGA')
on conflict (id) do nothing;

insert into public.categories (name, slug, position) values
  ('Árabes', 'arabes', 1),
  ('Importados', 'importados', 2),
  ('Femininos', 'femininos', 3),
  ('Masculinos', 'masculinos', 4),
  ('Unissex', 'unissex', 5)
on conflict (slug) do nothing;
