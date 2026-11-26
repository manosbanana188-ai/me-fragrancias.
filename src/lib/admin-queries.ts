import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { DEFAULT_COMBO, type ComboConfig } from "./combo";
import type { Category, ProductFull } from "./types";

export async function getAdminFormData(supabase: SupabaseClient) {
  const [{ data: categories }, { data: brandRows }, { data: settings }] = await Promise.all([
    supabase.from("categories").select("*").order("position"),
    supabase.from("products").select("brand").not("brand", "is", null),
    supabase.from("settings").select("combo_enabled, combo_qty, combo_price").eq("id", 1).maybeSingle(),
  ]);
  const combo: ComboConfig = settings
    ? { enabled: Boolean(settings.combo_enabled), qty: Number(settings.combo_qty), price: Number(settings.combo_price) }
    : DEFAULT_COMBO;
  const brands = [...new Set((brandRows ?? []).map((r) => r.brand as string))].sort((a, b) => a.localeCompare(b, "pt-BR"));
  return { categories: (categories ?? []) as Category[], brands, combo };
}

export async function getAdminProduct(supabase: SupabaseClient, id: string) {
  const { data } = await supabase
    .from("products")
    .select("*, product_images(*), product_variants(*), categories(name, slug)")
    .eq("id", id)
    .maybeSingle();
  if (!data) return null;
  const p = data as ProductFull;
  return {
    ...p,
    price: Number(p.price),
    promo_price: p.promo_price == null ? null : Number(p.promo_price),
    product_images: [...p.product_images].sort((a, b) => a.position - b.position),
  };
}
