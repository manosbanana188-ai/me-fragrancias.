import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

const MARKER = "/storage/v1/object/public/products/";

export const storagePath = (url: string) => (url.includes(MARKER) ? decodeURIComponent(url.split(MARKER)[1]) : null);

/** Apaga do Storage as fotos que não são mais usadas por nenhum produto (duplicados compartilham arquivos). */
export async function removeUnusedFiles(supabase: SupabaseClient, urls: string[]) {
  const candidates = [...new Set(urls)].filter((u) => storagePath(u));
  if (!candidates.length) return;
  const { data: stillUsed } = await supabase.from("product_images").select("url").in("url", candidates);
  const used = new Set((stillUsed ?? []).map((r) => r.url));
  const paths = candidates.filter((u) => !used.has(u)).map((u) => storagePath(u)!);
  if (paths.length) await supabase.storage.from("products").remove(paths);
}
