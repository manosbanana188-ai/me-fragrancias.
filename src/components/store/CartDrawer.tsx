"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { BagIcon, CloseIcon, MarkIcon, MinusIcon, PlusIcon, TrashIcon, WhatsAppIcon } from "@/components/icons";
import { useCart } from "@/lib/cart";
import { formatBRL } from "@/lib/format";
import { trackWhatsAppClick } from "@/lib/track";
import { productUrl } from "@/lib/urls";
import { cartMessage, waLink } from "@/lib/whatsapp";
import { InstagramOrder } from "./InstagramOrder";

/** Botão da sacola no topo, com a contagem de itens. */
export function CartButton() {
  const { totals, setOpen } = useCart();
  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      className="relative -mr-2 grid size-11 place-items-center text-text transition-colors hover:text-primary"
      aria-label={totals.count ? `Sacola, ${totals.count} ${totals.count === 1 ? "item" : "itens"}` : "Sacola vazia"}
    >
      <BagIcon className="size-6" />
      {totals.count > 0 && (
        <span className="absolute right-0.5 top-0.5 grid min-w-5 place-items-center rounded-full bg-primary px-1 text-[11px] font-extrabold leading-5 text-on-primary tabular-nums">
          {totals.count}
        </span>
      )}
    </button>
  );
}

export function CartDrawer({ storeName, whatsappNumber, instagram }: { storeName: string; whatsappNumber: string; instagram: string | null }) {
  const [showOrder, setShowOrder] = useState(false);
  const { lines, totals, combo, inCombo, open, setOpen, setQty, remove } = useCart();
  const isClient = useSyncExternalStore(() => () => {}, () => true, () => false);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, setOpen]);

  if (!isClient) return null;

  const text = cartMessage({
      storeName,
      lines: lines.map((l) => ({ ...l, url: productUrl(l.slug) })),
      subtotal: totals.subtotal,
      discount: totals.discount,
      total: totals.total,
      comboLabel: combo.label,
      sets: totals.sets,
    });

  const finish = () => {
    if (!lines.length) return;
    if (!whatsappNumber) { setShowOrder(true); return; }
    for (const l of lines) trackWhatsAppClick(l.productId, l.variantId);
    window.open(waLink(whatsappNumber, text), "_blank", "noopener,noreferrer");
  };

  return createPortal(
    <div className={`fixed inset-0 z-[80] ${open ? "" : "pointer-events-none"}`} aria-hidden={!open} inert={!open}>
      <div className={`absolute inset-0 bg-black/75 backdrop-blur-[2px] transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`} onClick={() => setOpen(false)} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Sacola"
        className={`absolute inset-y-0 right-0 flex w-full max-w-[420px] flex-col border-l border-border bg-background pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)] shadow-[-20px_0_60px_-20px_rgba(0,0,0,.9)] transition-transform duration-300 ease-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-border/60 px-4">
          <span className="flex items-center gap-2.5">
            <BagIcon className="size-6 text-primary" />
            <span className="display text-2xl">Sacola</span>
            {totals.count > 0 && <span className="text-sm text-subtle">({totals.count})</span>}
          </span>
          <button type="button" onClick={() => setOpen(false)} className="-mr-2 grid size-11 place-items-center rounded-full text-text transition-colors hover:text-primary" aria-label="Fechar sacola">
            <CloseIcon className="size-6" />
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <MarkIcon className="w-16 text-border" />
            <p className="text-muted">Sua sacola está vazia.</p>
            {combo.enabled && <p className="text-sm text-subtle">Peças com o selo {combo.label}: leve {combo.qty} e pague {formatBRL(combo.price)}.</p>}
            <Link href="/produtos" onClick={() => setOpen(false)} className="btn btn-ghost mt-2">
              Ver produtos
            </Link>
          </div>
        ) : (
          <>
            <ComboProgress />
            <ul className="flex-1 divide-y divide-border/60 overflow-y-auto overscroll-contain px-4">
              {lines.map((l) => (
                <li key={l.key} className="flex gap-3 py-4">
                  <Link href={`/produto/${l.slug}`} onClick={() => setOpen(false)} className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-[var(--radius-sm)] bg-surface">
                    {l.image ? <Image src={l.image} alt={l.name} fill sizes="80px" className="object-cover" /> : <MarkIcon className="m-auto mt-6 w-8 text-border" />}
                  </Link>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm font-medium leading-tight">{l.name}</p>
                    <p className="mt-1 text-xs uppercase tracking-[0.12em] text-subtle">{[l.color, l.size].filter(Boolean).join(" · ")}</p>
                    {inCombo(l.productId) && <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.12em] text-primary">Combo {combo.label}</p>}
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="flex items-center rounded-[var(--radius)] border border-border">
                        <button type="button" onClick={() => setQty(l.key, l.qty - 1)} className="grid size-9 place-items-center text-muted hover:text-primary" aria-label={`Diminuir ${l.name}`}>
                          <MinusIcon className="size-4" />
                        </button>
                        <span className="w-7 text-center text-sm font-bold tabular-nums" aria-live="polite">{l.qty}</span>
                        <button type="button" onClick={() => setQty(l.key, l.qty + 1)} disabled={l.qty >= (l.max ?? 20)} className="grid size-9 place-items-center text-muted hover:text-primary disabled:opacity-30" aria-label={`Aumentar ${l.name}`}>
                          <PlusIcon className="size-4" />
                        </button>
                      </div>
                      <span className="text-sm font-bold tabular-nums">{formatBRL(l.unitPrice * l.qty)}</span>
                    </div>
                  </div>
                  <button type="button" onClick={() => remove(l.key)} className="-mr-2 grid size-9 shrink-0 place-items-center self-start text-subtle hover:text-danger" aria-label={`Tirar ${l.name} da sacola`}>
                    <TrashIcon className="size-4" />
                  </button>
                </li>
              ))}
            </ul>

            <div className="shrink-0 space-y-1.5 border-t border-border bg-surface/60 px-4 pb-4 pt-4 text-sm">
              {totals.discount > 0 && (
                <>
                  <div className="flex justify-between text-muted">
                    <span>Subtotal</span>
                    <span className="tabular-nums line-through">{formatBRL(totals.subtotal)}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-primary">
                    <span>Combo {combo.label}{totals.sets > 1 ? ` (x${totals.sets})` : ""}</span>
                    <span className="tabular-nums">-{formatBRL(totals.discount)}</span>
                  </div>
                </>
              )}
              <div className="flex items-baseline justify-between pt-1">
                <span className="label">Total</span>
                <span className="text-2xl font-bold text-primary tabular-nums">{formatBRL(totals.total)}</span>
              </div>
              {(whatsappNumber || instagram) && !(showOrder && !whatsappNumber) && <button type="button" onClick={finish} className="btn btn-primary mt-3 w-full text-[14px]">
                {whatsappNumber ? <><WhatsAppIcon className="size-6" /> Finalizar no WhatsApp</> : "Preparar pedido para o Instagram"}
              </button>}
              {showOrder && !whatsappNumber && instagram && <InstagramOrder handle={instagram} message={text} />}
              <p className="pt-1 text-center text-xs text-subtle">Você manda o pedido pra gente e combina pagamento e entrega.</p>
            </div>
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}

function ComboProgress() {
  const { totals, combo } = useCart();
  if (totals.comboUnits === 0) return null;
  const falta = `${totals.missing} peça${totals.missing > 1 ? "s" : ""} do combo`;
  const msg =
    totals.missing === 0
      ? `Combo ativado: ${totals.sets > 1 ? `${totals.sets} combos de ` : ""}${combo.qty} peças por ${formatBRL(combo.price)}`
      : totals.sets > 0
        ? `Combo ativado! Mais ${falta} e você fecha outro ${combo.qty} por ${formatBRL(combo.price)}`
        : `Falta${totals.missing > 1 ? "m" : ""} ${falta} pra fechar ${combo.qty} por ${formatBRL(combo.price)}`;
  return (
    <div className={`shrink-0 px-4 py-3 text-center text-[13px] font-semibold ${totals.missing === 0 ? "bg-primary text-on-primary" : "bg-primary/10 text-primary"}`} role="status">
      {msg}
    </div>
  );
}
