// Gera demo/seed-exemplo.sql a partir de demo/seed-exemplo.json.
// O .sql é opcional: rode no SQL Editor do Supabase (depois das migrations) para a loja já abrir com
// produtos e fotos de exemplo. Rodar: node scripts/gen-seed-exemplo.mjs
import { readFileSync, writeFileSync } from "node:fs";

const data = JSON.parse(readFileSync("demo/seed-exemplo.json", "utf8"));
const q = (v) => (v == null ? "null" : typeof v === "number" || typeof v === "boolean" ? String(v) : `'${String(v).replace(/'/g, "''")}'`);
const pid = (slug) => `(select id from public.products where slug = ${q(slug)})`;

const out = [
  "-- Dados de EXEMPLO (opcional). Rode no SQL Editor do Supabase depois das migrations 0001 a 0007 e do seed.sql.",
  "-- Cria categorias e produtos ilustrativos para a ME Fragrâncias.",
  "-- As fotos ficam em public/perfumes (vão junto com o site). Para começar a loja do cliente do zero,",
  "-- apague os produtos de exemplo pelo painel antes de publicar.",
  "-- Gerado por scripts/gen-seed-exemplo.mjs a partir de demo/seed-exemplo.json.",
  "",
  "begin;",
  "",
  "insert into public.categories (name, slug, position) values",
  data.categories.map((c) => `  (${q(c.name)}, ${q(c.slug)}, ${c.position})`).join(",\n"),
  "on conflict (slug) do update set name = excluded.name, position = excluded.position;",
  "",
  "-- produtos de exemplo: execute uma vez em um ambiente de teste",
  "",
];

// datas de cadastro escalonadas: o primeiro da lista aparece como o mais recente
data.products.forEach((p, i) => {
  out.push(
    `insert into public.products (name, slug, description, brand, category_id, price, promo_price, is_active, is_featured, in_combo, created_at)
values (${[p.name, p.slug, p.description, p.brand].map(q).join(", ")}, (select id from public.categories where slug = ${q(p.category)}), ${q(p.price)}, ${q(p.promo_price)}, ${q(p.is_active)}, ${q(p.is_featured)}, ${q(p.in_combo)}, now() - interval '${i * 9} hours');`,
  );
  out.push(
    `insert into public.product_images (product_id, url, position, color) values\n${p.images.map((im, n) => `  (${pid(p.slug)}, ${q(im.url)}, ${n}, ${q(im.color)})`).join(",\n")};`,
  );
  out.push(
    `insert into public.product_variants (product_id, color, size, available, stock) values\n${p.variants.map((v) => `  (${pid(p.slug)}, ${q(v.color)}, ${q(v.size)}, ${q(v.available)}, ${q(v.stock)})`).join(",\n")};`,
  );
  out.push("");
});

out.push("commit;", "", "-- Remova os produtos de exemplo pelo painel antes da publicação.", "");
writeFileSync("demo/seed-exemplo.sql", out.join("\n"));
console.log("Produtos ilustrativos gerados:", data.products.length);
