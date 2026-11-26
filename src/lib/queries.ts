import "server-only";
import { cache } from "react";
import { createPublicClient } from "./supabase/public";
import { DEFAULT_COMBO, type ComboConfig } from "./combo";
import type { Category, ProductFull, Settings } from "./types";

const PRODUCT_SELECT = "*, product_images(*), product_variants(*), categories(name, slug)";

const DEFAULT_SETTINGS: Settings = {
  id: 1,
  store_name: "ME Fragrâncias",
  slogan: "Perfumes árabes e importados",
  whatsapp_number: "",
  logo_url: "/logo-wide.png",
  instagram: "me.duasessenciasperfumes",
  announcement: null,
  black_friday: false,
  combo_enabled: DEFAULT_COMBO.enabled,
  combo_qty: DEFAULT_COMBO.qty,
  combo_price: DEFAULT_COMBO.price,
};

function normalize(p: ProductFull): ProductFull {
  return {
    ...p,
    price: Number(p.price),
    promo_price: p.promo_price == null ? null : Number(p.promo_price),
    in_combo: Boolean(p.in_combo),
    product_images: [...(p.product_images ?? [])].sort((a, b) => a.position - b.position),
    product_variants: p.product_variants ?? [],
  };
}

export const getSettings = cache(async (): Promise<Settings> => {
  const { data } = await createPublicClient().from("settings").select("*").eq("id", 1).maybeSingle();
  // colunas novas podem não existir ainda (migration 0006 não rodada): cai no padrão
  return { ...DEFAULT_SETTINGS, ...(data ?? {}), combo_price: Number(data?.combo_price ?? DEFAULT_SETTINGS.combo_price) };
});

export const toComboConfig = (s: Settings): ComboConfig => ({
  enabled: Boolean(s.combo_enabled),
  qty: Number(s.combo_qty) || DEFAULT_COMBO.qty,
  price: Number(s.combo_price) || DEFAULT_COMBO.price,
});

/** Ids dos produtos visíveis que entram no combo (a sacola usa para calcular o desconto). */
export const getComboProductIds = cache(async (): Promise<string[]> => {
  const { data, error } = await createPublicClient().from("products").select("id").eq("is_active", true).eq("in_combo", true);
  if (error) return [];
  return (data ?? []).map((r) => r.id as string);
});

export const getCategories = cache(async (): Promise<Category[]> => {
  const { data } = await createPublicClient().from("categories").select("*").order("position");
  return data ?? [];
});

export async function getFeaturedProducts(limit = 8) {
  const { data } = await createPublicClient()
    .from("products").select(PRODUCT_SELECT)
    .eq("is_active", true).eq("is_featured", true)
    .order("created_at", { ascending: false }).limit(limit);
  return (data ?? []).map(normalize);
}

export async function getLatestProducts(limit = 8) {
  const { data } = await createPublicClient()
    .from("products").select(PRODUCT_SELECT)
    .eq("is_active", true)
    .order("created_at", { ascending: false }).limit(limit);
  return (data ?? []).map(normalize);
}

export async function getProductsByCategory(categoryId: string | null) {
  let q = createPublicClient().from("products").select(PRODUCT_SELECT).eq("is_active", true);
  if (categoryId) q = q.eq("category_id", categoryId);
  const { data } = await q.order("created_at", { ascending: false });
  return (data ?? []).map(normalize);
}

export const getProductBySlug = cache(async (slug: string) => {
  const { data } = await createPublicClient()
    .from("products").select(PRODUCT_SELECT)
    .eq("slug", slug).eq("is_active", true).maybeSingle();
  return data ? normalize(data as ProductFull) : null;
});

export async function getRelatedProducts(p: ProductFull, limit = 4) {
  if (!p.category_id) return [];
  const { data } = await createPublicClient()
    .from("products").select(PRODUCT_SELECT)
    .eq("is_active", true).eq("category_id", p.category_id).neq("id", p.id)
    .order("created_at", { ascending: false }).limit(limit);
  return (data ?? []).map(normalize);
}

export async function searchProducts(term: string) {
  const t = term.trim().slice(0, 60).replace(/[%_,()*:."\\]/g, " ").trim();
  if (!t) return [];
  const { data } = await createPublicClient()
    .from("products").select(PRODUCT_SELECT)
    .eq("is_active", true)
    .or(`name.ilike.%${t}%,brand.ilike.%${t}%,description.ilike.%${t}%`)
    .order("created_at", { ascending: false }).limit(48);
  return (data ?? []).map(normalize);
}

export async function getAllSlugs() {
  const { data } = await createPublicClient().from("products").select("slug, created_at").eq("is_active", true);
  return data ?? [];
}
