import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductGrid } from "@/components/store/ProductCard";
import { ProductView } from "@/components/store/ProductView";
import { SectionTitle } from "@/components/store/SectionTitle";
import { finalPrice, formatBRL } from "@/lib/format";
import { getAllSlugs, getProductBySlug, getRelatedProducts, getSettings } from "@/lib/queries";
import { SITE_URL } from "@/lib/supabase/env";
import { absoluteUrl, productUrl } from "@/lib/urls";

export const revalidate = 3600;

export async function generateStaticParams() {
  const slugs = await getAllSlugs();
  return slugs.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/produto/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const [product, settings] = await Promise.all([getProductBySlug(slug), getSettings()]);
  if (!product) return { title: "Produto não encontrado" };

  const price = formatBRL(finalPrice(product));
  const title = `${product.name} | ${price}`;
  const description =
    (product.description?.slice(0, 150) ?? `${product.name} na ${settings.store_name}.`) + " Escolha o volume e consulte a disponibilidade com a loja.";
  const url = productUrl(product.slug);
  const ogImage = `${SITE_URL}/api/og/${product.slug}`;

  return {
    title: product.name,
    description,
    alternates: { canonical: `/produto/${product.slug}` },
    openGraph: {
      type: "website",
      title,
      description,
      url,
      images: [{ url: ogImage, width: 1200, height: 630, alt: product.name, type: "image/jpeg" }],
    },
    twitter: { card: "summary_large_image", title, description, images: [ogImage] },
  };
}

export default async function ProductPage({ params }: PageProps<"/produto/[slug]">) {
  const { slug } = await params;
  const [product, settings] = await Promise.all([getProductBySlug(slug), getSettings()]);
  if (!product) notFound();
  const related = await getRelatedProducts(product);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description ?? undefined,
    brand: product.brand ? { "@type": "Brand", name: product.brand } : undefined,
    image: product.product_images.map((i) => absoluteUrl(i.url)),
    offers: {
      "@type": "Offer",
      priceCurrency: "BRL",
      price: finalPrice(product).toFixed(2),
      availability: product.product_variants.some((v) => v.available) ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: productUrl(product.slug),
    },
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-32 pt-6 sm:px-6 sm:pt-10 md:pb-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav aria-label="Trilha" className="mb-5 truncate text-xs uppercase tracking-[0.2em] text-subtle">
        <Link href="/" className="hover:text-primary">Início</Link>
        {product.categories && (
          <>
            <span className="mx-1.5">/</span>
            <Link href={`/categoria/${product.categories.slug}`} className="hover:text-primary">{product.categories.name}</Link>
          </>
        )}
      </nav>

      <ProductView product={product} storeName={settings.store_name} whatsappNumber={settings.whatsapp_number} instagram={settings.instagram} url={productUrl(product.slug)} />

      {related.length > 0 && (
        <section className="mt-20">
          <SectionTitle brush eyebrow="Combina com">Você também vai curtir</SectionTitle>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
}
