-- Dados de EXEMPLO (opcional). Rode no SQL Editor do Supabase depois das migrations 0001 a 0007 e do seed.sql.
-- Cria categorias e produtos ilustrativos para a ME Fragrâncias.
-- As fotos ficam em public/perfumes (vão junto com o site). Para começar a loja do cliente do zero,
-- apague os produtos de exemplo pelo painel antes de publicar.
-- Gerado por scripts/gen-seed-exemplo.mjs a partir de demo/seed-exemplo.json.

begin;

insert into public.categories (name, slug, position) values
  ('Árabes', 'arabes', 1),
  ('Importados', 'importados', 2),
  ('Femininos', 'femininos', 3),
  ('Masculinos', 'masculinos', 4),
  ('Unissex', 'unissex', 5)
on conflict (slug) do update set name = excluded.name, position = excluded.position;

-- produtos de exemplo: execute uma vez em um ambiente de teste

insert into public.products (name, slug, description, brand, category_id, price, promo_price, is_active, is_featured, in_combo, created_at)
values ('Rosa de Seda', 'demo-me-rosa-de-seda', 'Produto ilustrativo para demonstração da loja.
Notas olfativas: Rosa, jasmim e almíscar branco.', null, (select id from public.categories where slug = 'femininos'), 189.9, null, true, true, false, now() - interval '0 hours');
insert into public.product_images (product_id, url, position, color) values
  ((select id from public.products where slug = 'demo-me-rosa-de-seda'), '/perfumes/rosa.webp', 0, null);
insert into public.product_variants (product_id, color, size, available, stock) values
  ((select id from public.products where slug = 'demo-me-rosa-de-seda'), 'Eau de Parfum', '100 ml', true, 7);

insert into public.products (name, slug, description, brand, category_id, price, promo_price, is_active, is_featured, in_combo, created_at)
values ('Oud Noturno', 'demo-me-oud-noturno', 'Produto ilustrativo para demonstração da loja.
Notas olfativas: Oud, âmbar e especiarias.', null, (select id from public.categories where slug = 'arabes'), 249.9, null, true, true, false, now() - interval '9 hours');
insert into public.product_images (product_id, url, position, color) values
  ((select id from public.products where slug = 'demo-me-oud-noturno'), '/perfumes/oud.webp', 0, null);
insert into public.product_variants (product_id, color, size, available, stock) values
  ((select id from public.products where slug = 'demo-me-oud-noturno'), 'Eau de Parfum', '100 ml', true, 5);

insert into public.products (name, slug, description, brand, category_id, price, promo_price, is_active, is_featured, in_combo, created_at)
values ('Cedro Solar', 'demo-me-cedro-solar', 'Produto ilustrativo para demonstração da loja.
Notas olfativas: Bergamota, cedro e vetiver.', null, (select id from public.categories where slug = 'importados'), 159.9, null, true, true, false, now() - interval '18 hours');
insert into public.product_images (product_id, url, position, color) values
  ((select id from public.products where slug = 'demo-me-cedro-solar'), '/perfumes/cedro.webp', 0, null);
insert into public.product_variants (product_id, color, size, available, stock) values
  ((select id from public.products where slug = 'demo-me-cedro-solar'), 'Eau de Parfum', '100 ml', true, 10);

insert into public.products (name, slug, description, brand, category_id, price, promo_price, is_active, is_featured, in_combo, created_at)
values ('Âmbar Dourado', 'demo-me-ambar-dourado', 'Produto ilustrativo para demonstração da loja.
Notas olfativas: Âmbar, baunilha e resinas.', null, (select id from public.categories where slug = 'unissex'), 219.9, null, true, true, false, now() - interval '27 hours');
insert into public.product_images (product_id, url, position, color) values
  ((select id from public.products where slug = 'demo-me-ambar-dourado'), '/perfumes/cedro.webp', 0, null);
insert into public.product_variants (product_id, color, size, available, stock) values
  ((select id from public.products where slug = 'demo-me-ambar-dourado'), 'Eau de Parfum', '80 ml', true, 4);

insert into public.products (name, slug, description, brand, category_id, price, promo_price, is_active, is_featured, in_combo, created_at)
values ('Bosque Intenso', 'demo-me-bosque-intenso', 'Produto ilustrativo para demonstração da loja.
Notas olfativas: Vetiver, pimenta-preta e cedro.', null, (select id from public.categories where slug = 'masculinos'), 179.9, null, true, false, false, now() - interval '36 hours');
insert into public.product_images (product_id, url, position, color) values
  ((select id from public.products where slug = 'demo-me-bosque-intenso'), '/perfumes/oud.webp', 0, null);
insert into public.product_variants (product_id, color, size, available, stock) values
  ((select id from public.products where slug = 'demo-me-bosque-intenso'), 'Eau de Parfum', '90 ml', false, 0);

commit;

-- Remova os produtos de exemplo pelo painel antes da publicação.
