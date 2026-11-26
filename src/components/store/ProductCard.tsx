import Image from "next/image";
import Link from "next/link";
import { MarkIcon } from "@/components/icons";
import type { ProductFull } from "@/lib/types";
import { ComboTag } from "./ComboTag";
import { Price, discountPct } from "./Price";

export function ProductCard({ product, priority = false }: { product: ProductFull; priority?: boolean }) {
  const img = product.product_images[0];
  const hover = product.product_images[1];
  const off = discountPct(product.price, product.promo_price);
  const soldOut = product.product_variants.length > 0 && !product.product_variants.some((v) => v.available);

  return (
    <Link
      href={`/produto/${product.slug}`}
      className="group block rounded-[var(--radius)] border border-border/70 bg-surface transition duration-300 hover:-translate-y-1 hover:border-primary hover:shadow-[0_18px_40px_-18px_rgba(235,196,4,.35)] focus-visible:border-primary"
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-t-[3px] bg-surface-2">
        {img ? (
          <>
            <Image
              src={img.url}
              alt={product.name}
              fill
              priority={priority}
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
              className="object-cover transition duration-500 ease-out group-hover:scale-105"
            />
            {hover && (
              <Image
                src={hover.url}
                alt=""
                fill
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                className="object-cover opacity-0 transition duration-500 ease-out group-hover:scale-105 group-hover:opacity-100 max-md:hidden"
              />
            )}
          </>
        ) : (
          <div className="grid h-full place-items-center text-border">
            <MarkIcon className="w-14" />
          </div>
        )}

        <div className="absolute left-2 top-2 flex flex-col items-start gap-1.5">
          {product.is_featured && (
            <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-background/85 px-2 py-1 font-brush text-xs text-primary backdrop-blur-sm">
              <MarkIcon className="w-3.5" /> Destaque
            </span>
          )}
          {off > 0 && (
            <span className="rounded-[var(--radius-sm)] bg-primary px-2 py-1 text-xs font-extrabold tracking-wider text-on-primary">-{off}%</span>
          )}
          <ComboTag productId={product.id} />
        </div>
        {soldOut && (
          <span className="absolute inset-x-0 bottom-0 bg-background/85 py-1.5 text-center text-xs font-semibold uppercase tracking-[0.25em] text-muted">
            Esgotado
          </span>
        )}
      </div>

      <div className="space-y-1 p-3 sm:p-4">
        {product.brand && <p className="text-xs font-semibold uppercase tracking-[0.25em] text-subtle">{product.brand}</p>}
        <h3 className="line-clamp-2 min-h-[2.5em] text-sm font-medium leading-tight text-text sm:text-[15px]">{product.name}</h3>
        <Price price={product.price} promo={product.promo_price} />
      </div>
    </Link>
  );
}

export function ProductGrid({ products, priorityCount = 0 }: { products: ProductFull[]; priorityCount?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} priority={i < priorityCount} />
      ))}
    </div>
  );
}
