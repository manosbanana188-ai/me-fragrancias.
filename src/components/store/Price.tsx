import { formatBRL, hasPromo } from "@/lib/format";

export function Price({ price, promo, size = "md" }: { price: number; promo: number | null; size?: "md" | "lg" }) {
  const promoOn = hasPromo({ price, promo_price: promo });
  const big = size === "lg";
  return (
    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
      <span className={`font-bold text-primary tabular-nums ${big ? "text-3xl" : "text-lg"}`}>{formatBRL(promoOn ? promo! : price)}</span>
      {promoOn && <span className={`text-subtle line-through tabular-nums ${big ? "text-lg" : "text-sm"}`}>{formatBRL(price)}</span>}
    </div>
  );
}

export function discountPct(price: number, promo: number | null) {
  if (!hasPromo({ price, promo_price: promo })) return 0;
  return Math.round((1 - promo! / price) * 100);
}
