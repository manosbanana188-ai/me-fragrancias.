"use server";
import { assertAdmin } from "@/lib/supabase/admin-guard";
import { slugify } from "@/lib/format";
import { revalidateStore } from "./revalidate";
import { removeUnusedFiles } from "./storage";
import { isAllowedImageUrl } from "./validate";

export type ProductInput = {
  id?: string;
  name: string;
  slug: string;
  description: string;
  brand: string;
  category_id: string | null;
  price: number;
  promo_price: number | null;
  is_active: boolean;
  is_featured: boolean;
  in_combo: boolean;
  images: { url: string; color: string | null }[];
  variants: { color: string | null; size: string; available: boolean; stock: number | null }[];
};

type Result = { ok: true; id: string; slug: string } | { ok: false; error: string };

function validate(input: ProductInput): string | null {
  if (!input.name.trim()) return "Informe o nome do produto.";
  if (!slugify(input.slug || input.name)) return "Slug inválido.";
  if (!(input.price >= 0)) return "Preço inválido.";
  if (input.is_active && !(input.price > 0)) return "Defina o preço antes de deixar o produto visível na loja.";
  if (input.promo_price != null && !(input.promo_price < input.price)) return "O preço promocional precisa ser menor que o preço normal.";
  if (input.name.length > 120) return "Nome muito longo (máximo 120 caracteres).";
  if (input.description.length > 3000) return "Descrição muito longa (máximo 3000 caracteres).";
  if (input.images.length > 20) return "Máximo de 20 fotos por produto.";
  if (input.variants.length > 300) return "Variações demais.";
  if (input.images.some((i) => !isAllowedImageUrl(i.url))) return "Foto com endereço inválido. Envie as fotos pelo painel.";
  const keys = new Set<string>();
  for (const v of input.variants) {
    const k = `${v.color ?? ""}|${v.size}`;
    if (!v.size.trim()) return "Há uma variação sem tamanho.";
    if (keys.has(k)) return `Variação repetida: ${v.color ?? "sem cor"} / ${v.size}`;
    keys.add(k);
  }
  return null;
}

export async function saveProduct(input: ProductInput): Promise<Result> {
  const error = validate(input);
  if (error) return { ok: false, error };
  const supabase = await assertAdmin();

  const slug = slugify(input.slug || input.name);
  const row = {
    name: input.name.trim(),
    slug,
    description: input.description.trim() || null,
    brand: input.brand.trim() || null,
    category_id: input.category_id || null,
    price: input.price,
    promo_price: input.promo_price,
    is_active: input.is_active,
    is_featured: input.is_featured,
    in_combo: input.in_combo,
  };

  let id = input.id;
  let oldSlug: string | null = null;
  let oldUrls: string[] = [];

  if (id) {
    const { data: prev } = await supabase.from("products").select("slug, product_images(url)").eq("id", id).single();
    oldSlug = prev?.slug ?? null;
    oldUrls = (prev?.product_images ?? []).map((i: { url: string }) => i.url);
    const { error: e } = await supabase.from("products").update(row).eq("id", id);
    if (e) return { ok: false, error: e.code === "23505" ? "Já existe um produto com esse slug." : e.message };
  } else {
    const { data, error: e } = await supabase.from("products").insert(row).select("id").single();
    if (e) return { ok: false, error: e.code === "23505" ? "Já existe um produto com esse slug." : e.message };
    id = data.id as string;
  }

  // fotos: substitui a lista inteira, mantendo a ordem
  await supabase.from("product_images").delete().eq("product_id", id);
  if (input.images.length) {
    const { error: e } = await supabase.from("product_images").insert(
      input.images.map((img, position) => ({ product_id: id, url: img.url, color: img.color || null, position })),
    );
    if (e) return { ok: false, error: `Erro nas fotos: ${e.message}` };
  }
  await removeUnusedFiles(supabase, oldUrls.filter((u) => !input.images.some((i) => i.url === u)));

  // variações: upsert por (cor, tamanho) para preservar os ids usados nas métricas
  const variants = input.variants.map((v) => ({
    product_id: id,
    color: v.color?.trim() || null,
    size: v.size.trim(),
    available: v.available,
    stock: v.stock,
  }));
  let keepIds: string[] = [];
  if (variants.length) {
    const { data, error: e } = await supabase
      .from("product_variants")
      .upsert(variants, { onConflict: "product_id,color,size" })
      .select("id");
    if (e) return { ok: false, error: `Erro nas variações: ${e.message}` };
    keepIds = (data ?? []).map((r) => r.id as string);
  }
  let del = supabase.from("product_variants").delete().eq("product_id", id);
  if (keepIds.length) del = del.not("id", "in", `(${keepIds.join(",")})`);
  await del;

  revalidateStore(`/produto/${slug}`, ...(oldSlug && oldSlug !== slug ? [`/produto/${oldSlug}`] : []), "/painel/produtos");
  return { ok: true, id: id!, slug };
}

export async function toggleProductFlag(id: string, field: "is_active" | "is_featured" | "in_combo", value: boolean) {
  const supabase = await assertAdmin();
  if (field === "is_active" && value) {
    const { data: cur } = await supabase.from("products").select("price").eq("id", id).single();
    if (!(Number(cur?.price) > 0)) return { ok: false as const, error: "Defina o preço antes de mostrar na loja." };
  }
  const { data, error } = await supabase.from("products").update({ [field]: value }).eq("id", id).select("slug").single();
  if (error) return { ok: false as const, error: error.message };
  revalidateStore(`/produto/${data.slug}`, "/painel/produtos");
  return { ok: true as const };
}

export async function duplicateProduct(id: string) {
  const supabase = await assertAdmin();
  const { data: p, error } = await supabase
    .from("products")
    .select("*, product_images(url, color, position), product_variants(color, size, available, stock)")
    .eq("id", id)
    .single();
  if (error || !p) return { ok: false as const, error: error?.message ?? "Produto não encontrado." };

  let n = 1;
  let slug = `${p.slug}-copia`;
  while ((await supabase.from("products").select("id").eq("slug", slug).maybeSingle()).data) slug = `${p.slug}-copia-${++n}`;

  const { data: copy, error: e } = await supabase
    .from("products")
    .insert({
      name: `${p.name} (cópia)`,
      slug,
      description: p.description,
      brand: p.brand,
      category_id: p.category_id,
      price: p.price,
      promo_price: p.promo_price,
      is_active: false, // cópia nasce oculta para revisar antes
      is_featured: false,
      in_combo: p.in_combo ?? false,
    })
    .select("id")
    .single();
  if (e) return { ok: false as const, error: e.message };

  if (p.product_images?.length)
    await supabase.from("product_images").insert(p.product_images.map((i: { url: string; color: string | null; position: number }) => ({ ...i, product_id: copy.id })));
  if (p.product_variants?.length)
    await supabase.from("product_variants").insert(
      p.product_variants.map((v: { color: string | null; size: string; available: boolean; stock: number | null }) => ({ ...v, product_id: copy.id })),
    );

  revalidateStore("/painel/produtos");
  return { ok: true as const, id: copy.id as string };
}

export async function deleteProduct(id: string) {
  const supabase = await assertAdmin();
  const { data: prev } = await supabase.from("products").select("slug, product_images(url)").eq("id", id).single();
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) return { ok: false as const, error: error.message };
  await removeUnusedFiles(supabase, (prev?.product_images ?? []).map((i: { url: string }) => i.url));
  revalidateStore(...(prev ? [`/produto/${prev.slug}`] : []), "/painel/produtos");
  return { ok: true as const };
}
