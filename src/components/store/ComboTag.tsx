"use client";
import { useCart } from "@/lib/cart";

/** Selo do combo no card: aparece só nos produtos marcados no painel, com o combo ligado. */
export function ComboTag({ productId }: { productId: string }) {
  const { inCombo, combo } = useCart();
  if (!inCombo(productId)) return null;
  return (
    <span className="rounded-[var(--radius-sm)] bg-background/85 px-2 py-1 text-[11px] font-extrabold uppercase tracking-wider text-primary backdrop-blur-sm">{combo.label}</span>
  );
}
