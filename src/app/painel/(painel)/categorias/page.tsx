import { CategoryManager } from "@/components/admin/CategoryManager";
import { PageHeader } from "@/components/admin/PageHeader";
import { requireAdmin } from "@/lib/supabase/admin-guard";
import type { Category } from "@/lib/types";

export const metadata = { title: "Categorias" };

export default async function CategoriesPage() {
  const { supabase } = await requireAdmin();
  const [{ data: categories }, { data: products }] = await Promise.all([
    supabase.from("categories").select("*").order("position"),
    supabase.from("products").select("category_id"),
  ]);
  const counts: Record<string, number> = {};
  for (const p of products ?? []) if (p.category_id) counts[p.category_id] = (counts[p.category_id] ?? 0) + 1;

  return (
    <>
      <PageHeader title="Categorias" subtitle="São os menus da loja (Árabes, Importados...). Aparecem no topo do site e na página inicial, nesta ordem." />
      <CategoryManager categories={(categories ?? []) as Category[]} counts={counts} />
    </>
  );
}
