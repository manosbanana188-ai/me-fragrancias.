import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CatalogBrowser } from "@/components/store/CatalogBrowser";
import { getCategories, getProductsByCategory, getSettings } from "@/lib/queries";

export const revalidate = 3600;

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/categoria/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const [categories, settings] = await Promise.all([getCategories(), getSettings()]);
  const category = categories.find((c) => c.slug === slug);
  if (!category) return {};
  return {
    title: category.name,
    description: `${category.name} na ${settings.store_name}. Explore os perfumes e consulte a disponibilidade.`,
    alternates: { canonical: `/categoria/${slug}` },
  };
}

export default async function CategoryPage({ params }: PageProps<"/categoria/[slug]">) {
  const { slug } = await params;
  const categories = await getCategories();
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();
  const products = await getProductsByCategory(category.id);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
      <nav aria-label="Trilha" className="mb-4 text-xs uppercase tracking-[0.2em] text-subtle">
        <Link href="/" className="hover:text-primary">Início</Link> <span className="mx-1.5">/</span> <span className="text-muted">{category.name}</span>
      </nav>
      <h1 className="display mb-8 text-[clamp(3rem,10vw,6rem)]">
        <span className="brush-mark text-on-primary">{category.name}</span>
      </h1>
      <CatalogBrowser products={products} />
    </div>
  );
}
