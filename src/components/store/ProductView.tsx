"use client";
import { useMemo, useState } from "react";
import { BagIcon, WhatsAppIcon } from "@/components/icons";
import { useCart } from "@/lib/cart";
import { compareSizes, finalPrice, formatBRL } from "@/lib/format";
import { trackWhatsAppClick } from "@/lib/track";
import type { ProductFull } from "@/lib/types";
import { productMessage, waLink } from "@/lib/whatsapp";
import { Price, discountPct } from "./Price";
import { ProductGallery } from "./ProductGallery";
import { InstagramOrder } from "./InstagramOrder";

export function ProductView({
  product,
  storeName,
  whatsappNumber,
  instagram,
  url,
}: {
  product: ProductFull;
  storeName: string;
  whatsappNumber: string;
  instagram: string | null;
  url: string;
}) {
  const variants = product.product_variants;
  const cart = useCart();
  const combo = cart.inCombo(product.id);

  const colors = useMemo(() => {
    const list: string[] = [];
    for (const v of variants) if (v.color && !list.includes(v.color)) list.push(v.color);
    return list;
  }, [variants]);

  const firstColor = colors.find((c) => variants.some((v) => v.color === c && v.available)) ?? colors[0] ?? null;
  const [color, setColor] = useState<string | null>(firstColor);
  const [size, setSize] = useState<string | null>(null);

  const sizes = useMemo(
    () =>
      variants
        .filter((v) => (colors.length ? v.color === color : true))
        .sort((a, b) => compareSizes(a.size, b.size)),
    [variants, colors.length, color],
  );

  const images = useMemo(() => {
    if (!color) return product.product_images;
    const forColor = product.product_images.filter((i) => i.color === color);
    const neutral = product.product_images.filter((i) => !i.color);
    return forColor.length ? [...forColor, ...neutral] : product.product_images;
  }, [product.product_images, color]);

  const selected = sizes.find((v) => v.size === size && v.available) ?? null;
  const anyAvailable = sizes.some((v) => v.available);
  const price = finalPrice(product);
  const off = discountPct(product.price, product.promo_price);

  const chooseColor = (c: string) => {
    setColor(c);
    const stillOk = variants.some((v) => v.color === c && v.size === size && v.available);
    if (!stillOk) setSize(null);
  };

  const [showOrder, setShowOrder] = useState(false);
  const text = selected ? productMessage({ storeName, name: product.name, color: selected.color, size: selected.size, price, url }) : "";
  const order = () => {
    if (!selected) return;
    if (!whatsappNumber) { setShowOrder(true); return; }
    trackWhatsAppClick(product.id, selected.id);
    window.open(waLink(whatsappNumber, text), "_blank", "noopener,noreferrer");
  };

  const addToBag = () => {
    if (!selected) return;
    cart.add({
      key: selected.id,
      productId: product.id,
      variantId: selected.id,
      slug: product.slug,
      name: product.name,
      color: selected.color,
      size: selected.size,
      unitPrice: price,
      image: images[0]?.url ?? null,
      max: selected.stock != null && selected.stock > 0 ? Math.min(selected.stock, 20) : 20,
    });
    cart.setOpen(true);
  };

  const buttonLabel = !anyAvailable ? "Esgotado" : selected ? "Adicionar à sacola" : "Escolha o volume";

  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
      {/* key: trocar de cor remonta a galeria e volta para a primeira foto */}
      <ProductGallery key={color ?? "_"} images={images} name={product.name} featured={product.is_featured} />

      <div>
        {product.brand && <p className="eyebrow mb-3">{product.brand}</p>}
        <h1 className="display text-[clamp(2.4rem,7vw,4.2rem)]">{product.name}</h1>

        <div className="mt-5 flex items-center gap-3">
          <Price price={product.price} promo={product.promo_price} size="lg" />
          {off > 0 && <span className="rounded-[var(--radius-sm)] bg-primary px-2 py-1 text-xs font-extrabold text-on-primary">-{off}%</span>}
        </div>
        {combo && (
          <p className="mt-4 inline-flex items-center gap-2 rounded-[var(--radius)] border border-primary/60 bg-primary/10 px-3 py-2 text-sm font-semibold text-primary">
            Combo: {cart.combo.qty} peças por {formatBRL(cart.combo.price)}. Misture as peças com este selo, em qualquer volume, na sacola.
          </p>
        )}

        {colors.length > 0 && (
          <fieldset className="mt-8">
            <legend className="label mb-3">
              Concentração: <span className="normal-case tracking-normal text-text">{color}</span>
            </legend>
            <div className="flex flex-wrap gap-2">
              {colors.map((c) => {
                const ok = variants.some((v) => v.color === c && v.available);
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => chooseColor(c)}
                    aria-pressed={color === c}
                    className={`h-11 rounded-[var(--radius)] border px-4 text-sm font-semibold transition-colors ${
                      color === c ? "border-primary text-primary" : "border-border text-text hover:border-muted"
                    } ${ok ? "" : "opacity-50"}`}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}

        <fieldset className="mt-7">
          <legend className="label mb-3">
            Tamanho{size && <span className="normal-case tracking-normal text-text">: {size}</span>}
          </legend>
          {sizes.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {sizes.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  disabled={!v.available}
                  onClick={() => setSize(v.size)}
                  aria-pressed={size === v.size}
                  aria-label={v.available ? `Volume ${v.size}` : `Volume ${v.size} indisponível`}
                  className={`relative h-12 min-w-12 rounded-[var(--radius)] border px-3 text-sm font-bold transition-colors ${
                    !v.available
                      ? "cursor-not-allowed border-border/50 text-subtle/60 line-through decoration-2"
                      : size === v.size
                        ? "border-primary bg-primary text-on-primary"
                        : "border-border text-text hover:border-primary"
                  }`}
                >
                  {v.size}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted">Consulte os volumes com a loja.</p>
          )}
          {selected?.stock != null && selected.stock > 0 && selected.stock <= 3 && (
            <p className="mt-3 text-sm font-semibold text-primary">{selected.stock === 1 ? "Última unidade" : `Últimas ${selected.stock} unidades`} nesse volume</p>
          )}
        </fieldset>

        <button type="button" onClick={addToBag} disabled={!selected} className="btn btn-primary mt-8 hidden w-full text-[15px] md:inline-flex">
          <BagIcon className="size-6" /> {buttonLabel}
        </button>
        {(whatsappNumber || instagram) && !(selected && showOrder && !whatsappNumber) && <button type="button" onClick={order} disabled={!selected} className="btn btn-ghost mt-3 w-full text-[13px] max-md:mt-6">
          {whatsappNumber ? <><WhatsAppIcon className="size-5" /> Pedir no WhatsApp</> : "Preparar pedido para o Instagram"}
        </button>}
        {selected && showOrder && !whatsappNumber && instagram && <InstagramOrder handle={instagram} message={text} />}
        <p className="mt-3 text-center text-xs text-subtle">
          Você fala direto com a gente. Sem cadastro, sem pagamento no site.
        </p>

        {product.description && (
          <div className="mt-10 border-t border-border/60 pt-6">
            <h2 className="label mb-3">Detalhes</h2>
            <p className="whitespace-pre-line leading-relaxed text-muted">{product.description}</p>
          </div>
        )}
      </div>

      {/* barra fixa no mobile */}
      <div className="product-sticky fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md md:hidden">
        <div className="flex items-center gap-3">
          <div className="min-w-0 shrink-0">
            <Price price={product.price} promo={product.promo_price} />
            {size && <p className="text-xs uppercase tracking-[0.15em] text-subtle">{[color, size].filter(Boolean).join(" · ")}</p>}
          </div>
          <button type="button" onClick={addToBag} disabled={!selected} className="btn btn-primary min-h-12 flex-1 gap-2 whitespace-nowrap px-3 text-[12px] tracking-[0.08em]">
            <BagIcon className="size-5 shrink-0" /> {buttonLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
