"use server";
import { slugify } from "@/lib/format";
import { assertAdmin } from "@/lib/supabase/admin-guard";
import { revalidateStore } from "./revalidate";

type R = { ok: true } | { ok: false; error: string };

export async function saveCategory(input: { id?: string; name: string; slug?: string; position?: number }): Promise<R> {
  const name = input.name.trim();
  if (!name) return { ok: false, error: "Informe o nome." };
  const slug = slugify(input.slug || name);
  const supabase = await assertAdmin();

  if (input.id) {
    const { error } = await supabase.from("categories").update({ name, slug }).eq("id", input.id);
    if (error) return { ok: false, error: error.code === "23505" ? "Já existe uma categoria com esse slug." : error.message };
  } else {
    const { data: last } = await supabase.from("categories").select("position").order("position", { ascending: false }).limit(1).maybeSingle();
    const { error } = await supabase.from("categories").insert({ name, slug, position: (last?.position ?? 0) + 1 });
    if (error) return { ok: false, error: error.code === "23505" ? "Já existe uma categoria com esse slug." : error.message };
  }
  revalidateStore("/painel/categorias");
  return { ok: true };
}

export async function reorderCategories(ids: string[]): Promise<R> {
  const supabase = await assertAdmin();
  for (const [i, id] of ids.entries()) {
    const { error } = await supabase.from("categories").update({ position: i + 1 }).eq("id", id);
    if (error) return { ok: false, error: error.message };
  }
  revalidateStore("/painel/categorias");
  return { ok: true };
}

export async function deleteCategory(id: string): Promise<R> {
  const supabase = await assertAdmin();
  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidateStore("/painel/categorias");
  return { ok: true };
}
