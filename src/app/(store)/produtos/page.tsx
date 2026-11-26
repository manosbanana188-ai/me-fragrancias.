import type { Metadata } from "next";
import { CatalogBrowser } from "@/components/store/CatalogBrowser";
import { getProductsByCategory } from "@/lib/queries";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Todos os produtos",
  alternates: { canonical: "/produtos" },
};

export default async function AllProductsPage() {
  const products = await getProductsByCategory(null);
  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
      <p className="eyebrow eyebrow-underline left mb-4">Coleção completa</p>
      <h1 className="display mb-8 text-[clamp(3rem,10vw,6rem)]">
        Todos os <span className="brush-mark text-on-primary">produtos</span>
      </h1>
      <CatalogBrowser products={products} />
    </div>
  );
}
