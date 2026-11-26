import { notFound } from "next/navigation";
import { PageHeader } from "@/components/admin/PageHeader";
import { ProductForm } from "@/components/admin/ProductForm";
import { getAdminFormData, getAdminProduct } from "@/lib/admin-queries";
import { requireAdmin } from "@/lib/supabase/admin-guard";

export const metadata = { title: "Editar produto" };

export default async function EditProductPage({ params }: PageProps<"/painel/produtos/[id]">) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const [product, { categories, brands, combo }] = await Promise.all([getAdminProduct(supabase, id), getAdminFormData(supabase)]);
  if (!product) notFound();
  return (
    <>
      <PageHeader title="Editar produto" subtitle={product.name} />
      <ProductForm key={product.id} product={product} categories={categories} brands={brands} combo={combo} />
    </>
  );
}
