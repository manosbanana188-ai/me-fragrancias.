import { PageHeader } from "@/components/admin/PageHeader";
import { ProductForm } from "@/components/admin/ProductForm";
import { getAdminFormData } from "@/lib/admin-queries";
import { requireAdmin } from "@/lib/supabase/admin-guard";

export const metadata = { title: "Novo produto" };

export default async function NewProductPage() {
  const { supabase } = await requireAdmin();
  const { categories, brands, combo } = await getAdminFormData(supabase);
  return (
    <>
      <PageHeader title="Novo produto" />
      <ProductForm categories={categories} brands={brands} combo={combo} />
    </>
  );
}
