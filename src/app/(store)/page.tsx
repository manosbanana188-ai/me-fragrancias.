import Link from "next/link";
import { MarkIcon, InstagramIcon } from "@/components/icons";
import { Reveal } from "@/components/motion/Reveal";
import { CategoryTiles } from "@/components/store/CategoryTiles";
import { HeroCarousel } from "@/components/store/HeroCarousel";
import { ProductCard } from "@/components/store/ProductCard";
import { ProductRail } from "@/components/store/ProductRail";
import { SectionTitle } from "@/components/store/SectionTitle";
import { TapeDivider } from "@/components/store/TapeDivider";
import { TrustBar } from "@/components/store/TrustBar";
import { instagramUrl } from "@/lib/format";
import { getCategories, getProductsByCategory, getSettings } from "@/lib/queries";
import type { ProductFull } from "@/lib/types";
import { genericMessage, waLink } from "@/lib/whatsapp";

export const revalidate = 3600;

export default async function HomePage() {
  const [settings, categories, products] = await Promise.all([getSettings(), getCategories(), getProductsByCategory(null)]);
  const ig = settings.instagram?.replace(/^@/, "");
  const whatsappHref = settings.whatsapp_number ? waLink(settings.whatsapp_number, genericMessage(settings.store_name)) : ig ? instagramUrl(ig) : "/produtos";

  const featured = products.filter((p) => p.is_featured);
  const latest = products.slice(0, 10);
  const byCategory = new Map<string, ProductFull[]>();
  for (const p of products) if (p.category_id) byCategory.set(p.category_id, [...(byCategory.get(p.category_id) ?? []), p]);
  const covers: Record<string, string> = {};
  for (const [id, list] of byCategory) {
    const img = list.find((p) => p.product_images[0])?.product_images[0];
    if (img) covers[id] = img.url;
  }
  const categoryRails = categories.filter((c) => (byCategory.get(c.id)?.length ?? 0) >= 2).slice(0, 3);

  const tapeItems = settings.black_friday
    ? ["BLACK FRIDAY", settings.store_name.toUpperCase(), "OFERTAS POR TEMPO LIMITADO", "CONSULTE A ENTREGA"]
    : [settings.store_name.toUpperCase(), (settings.slogan ?? "Perfumes árabes e importados").toUpperCase(), "CONSULTE A ENTREGA", "MONTE SEU PEDIDO"];

  return (
    <>
      <h1 className="sr-only">{settings.store_name}: {settings.slogan ?? "Perfumes árabes e importados"}. Catálogo de perfumaria.</h1>

      <HeroCarousel
        blackFriday={settings.black_friday}
        whatsappHref={whatsappHref}
        slogan={settings.slogan}
        storeName={settings.store_name}
      />

      <TrustBar />

      {featured.length > 0 && (
        <ProductRail title="Destaques" eyebrow="Escolhidos a dedo" href="/produtos" accent={<MarkIcon className="w-9 text-primary sm:w-11" />}>
          {featured.map((p, i) => (
            <ProductCard key={p.id} product={p} priority={i < 2} />
          ))}
        </ProductRail>
      )}

      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 sm:pt-20">
        <SectionTitle brush eyebrow="Navegue por">Categorias</SectionTitle>
        <CategoryTiles categories={categories} covers={covers} />
      </section>

      <TapeDivider items={tapeItems} />

      {latest.length > 0 ? (
        <ProductRail title="Lançamentos" eyebrow="Acabou de chegar" href="/produtos">
          {latest.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </ProductRail>
      ) : (
        <section className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal>
            <div className="relative overflow-hidden rounded-[var(--radius-md)] border border-border bg-surface px-6 py-14 text-center">
              <div className="tape-stripes absolute -left-8 top-6 h-5 w-48 -rotate-12 opacity-70" />
              <div className="tape-stripes absolute -right-8 bottom-6 h-5 w-48 -rotate-12 opacity-70" />
              <MarkIcon className="mx-auto w-12 text-primary" />
              <h2 className="display mt-4 text-4xl sm:text-5xl">Novidades chegando</h2>
              <p className="mx-auto mt-3 max-w-md text-muted">A coleção está sendo fotografada. Enquanto isso, fale com a loja para consultar as fragrâncias disponíveis.</p>
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-7">
                Consultar disponibilidade
              </a>
            </div>
          </Reveal>
        </section>
      )}

      {categoryRails.map((c) => (
        <ProductRail key={c.id} title={c.name} href={`/categoria/${c.slug}`}>
          {byCategory.get(c.id)!.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </ProductRail>
      ))}

      {ig && (
        <section className="relative mt-20 overflow-hidden bg-primary text-on-primary sm:mt-28">
          <div className="tape-stripes absolute inset-x-0 top-0 h-2 opacity-90 [background-image:repeating-linear-gradient(-45deg,#1c1c1c_0_10px,transparent_10px_20px)]" />
          <div className="mx-auto flex max-w-7xl flex-col items-start gap-6 px-4 py-12 sm:px-6 md:flex-row md:items-center md:justify-between md:py-16">
            <Reveal>
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.35em]">Novidades primeiro no Insta</p>
              <h2 className="display text-[clamp(2.6rem,9vw,5.5rem)]">
                Siga <span className="font-brush normal-case">@{ig}</span>
              </h2>
            </Reveal>
            <a href={instagramUrl(ig)} target="_blank" rel="noopener noreferrer" className="btn shrink-0 bg-on-primary text-primary hover:bg-black">
              <InstagramIcon className="size-5" /> Seguir no Instagram
            </a>
          </div>
        </section>
      )}

      <div className="sr-only">
        <Link href="/produtos">Ver todos os produtos</Link>
      </div>
    </>
  );
}
