"use client";
import { useMemo, useState } from "react";
import { CloseIcon, FilterIcon } from "@/components/icons";
import { compareSizes, finalPrice } from "@/lib/format";
import type { ProductFull } from "@/lib/types";
import { ProductGrid } from "./ProductCard";

type Sort = "recent" | "price-asc" | "price-desc" | "name";

const SORTS: { value: Sort; label: string }[] = [
  { value: "recent", label: "Mais recentes" },
  { value: "price-asc", label: "Menor preço" },
  { value: "price-desc", label: "Maior preço" },
  { value: "name", label: "Nome (A-Z)" },
];

export function CatalogBrowser({ products }: { products: ProductFull[] }) {
  const sizes = useMemo(
    () => [...new Set(products.flatMap((p) => p.product_variants.filter((v) => v.available).map((v) => v.size)))].sort(compareSizes),
    [products],
  );
  const brands = useMemo(
    () => [...new Set(products.map((p) => p.brand).filter(Boolean) as string[])].sort((a, b) => a.localeCompare(b, "pt-BR")),
    [products],
  );
  const bounds = useMemo(() => {
    const prices = products.map(finalPrice);
    return { min: Math.floor(Math.min(...prices, 0)), max: Math.ceil(Math.max(...prices, 0)) };
  }, [products]);

  const [selSizes, setSelSizes] = useState<string[]>([]);
  const [selBrands, setSelBrands] = useState<string[]>([]);
  const [minP, setMinP] = useState("");
  const [maxP, setMaxP] = useState("");
  const [sort, setSort] = useState<Sort>("recent");
  const [open, setOpen] = useState(false);

  const toggle = (list: string[], set: (v: string[]) => void, v: string) =>
    set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const filtered = useMemo(() => {
    const min = minP ? Number(minP) : -Infinity;
    const max = maxP ? Number(maxP) : Infinity;
    const out = products.filter((p) => {
      const price = finalPrice(p);
      if (price < min || price > max) return false;
      if (selBrands.length && !selBrands.includes(p.brand ?? "")) return false;
      if (selSizes.length && !p.product_variants.some((v) => v.available && selSizes.includes(v.size))) return false;
      return true;
    });
    const by: Record<Sort, (a: ProductFull, b: ProductFull) => number> = {
      recent: (a, b) => b.created_at.localeCompare(a.created_at),
      "price-asc": (a, b) => finalPrice(a) - finalPrice(b),
      "price-desc": (a, b) => finalPrice(b) - finalPrice(a),
      name: (a, b) => a.name.localeCompare(b.name, "pt-BR"),
    };
    return out.sort(by[sort]);
  }, [products, selSizes, selBrands, minP, maxP, sort]);

  const activeCount = selSizes.length + selBrands.length + (minP ? 1 : 0) + (maxP ? 1 : 0);
  const clear = () => {
    setSelSizes([]);
    setSelBrands([]);
    setMinP("");
    setMaxP("");
  };

  const chip = (active: boolean) =>
    `min-w-11 h-10 px-3 rounded-[var(--radius)] border text-sm font-semibold transition-colors ${
      active ? "border-primary bg-primary text-on-primary" : "border-border text-text hover:border-primary"
    }`;

  const filters = (
    <div className="space-y-7">
      {sizes.length > 0 && (
        <fieldset>
          <legend className="label mb-3">Volume</legend>
          <div className="flex flex-wrap gap-2">
            {sizes.map((s) => (
              <button key={s} type="button" aria-pressed={selSizes.includes(s)} onClick={() => toggle(selSizes, setSelSizes, s)} className={chip(selSizes.includes(s))}>
                {s}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      {brands.length > 0 && (
        <fieldset>
          <legend className="label mb-3">Marca</legend>
          <div className="space-y-1">
            {brands.map((b) => (
              <label key={b} className="flex min-h-10 cursor-pointer items-center gap-3 text-sm text-muted hover:text-text">
                <input type="checkbox" checked={selBrands.includes(b)} onChange={() => toggle(selBrands, setSelBrands, b)} className="size-4 accent-[#EBC404]" />
                {b}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <fieldset>
        <legend className="label mb-3">Faixa de preço</legend>
        <div className="flex items-center gap-2">
          <input inputMode="numeric" value={minP} onChange={(e) => setMinP(e.target.value.replace(/\D/g, ""))} placeholder={`R$ ${bounds.min}`} aria-label="Preço mínimo" className="input" />
          <span className="text-subtle">a</span>
          <input inputMode="numeric" value={maxP} onChange={(e) => setMaxP(e.target.value.replace(/\D/g, ""))} placeholder={`R$ ${bounds.max}`} aria-label="Preço máximo" className="input" />
        </div>
      </fieldset>
      {activeCount > 0 && (
        <button type="button" onClick={clear} className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
          Limpar filtros
        </button>
      )}
    </div>
  );

  return (
    <div className="lg:grid lg:grid-cols-[240px_1fr] lg:gap-10">
      <aside className="hidden lg:block">
        <div className="sticky top-24">{filters}</div>
      </aside>

      <div>
        <div className="mb-5 flex items-center justify-between gap-3">
          <button type="button" onClick={() => setOpen(true)} className="btn btn-ghost min-h-11 px-4 lg:hidden">
            <FilterIcon className="size-4" /> Filtros{activeCount > 0 && <span className="grid size-5 place-items-center rounded-full bg-primary text-xs text-on-primary">{activeCount}</span>}
          </button>
          <p className="hidden text-sm text-subtle lg:block">
            {filtered.length} {filtered.length === 1 ? "produto" : "produtos"}
          </p>
          <label className="flex items-center gap-2 text-sm">
            <span className="sr-only sm:not-sr-only sm:text-subtle">Ordenar</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="input h-11 min-h-0 w-auto py-0 pr-8 text-sm">
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </label>
        </div>

        <h2 className="sr-only">Produtos</h2>
        {filtered.length > 0 ? (
          <ProductGrid products={filtered} priorityCount={4} />
        ) : (
          <div className="rounded-[var(--radius)] border border-dashed border-border px-6 py-16 text-center">
            <p className="display text-3xl">Nada por aqui</p>
            <p className="mt-2 text-sm text-muted">Nenhum produto com esses filtros.</p>
            {activeCount > 0 && <button type="button" onClick={clear} className="btn btn-primary mt-6">Limpar filtros</button>}
          </div>
        )}
      </div>

      {/* gaveta de filtros no mobile */}
      <div className={`fixed inset-0 z-50 lg:hidden ${open ? "" : "pointer-events-none"}`} aria-hidden={!open} inert={!open}>
        <div className={`absolute inset-0 bg-black/70 transition-opacity ${open ? "opacity-100" : "opacity-0"}`} onClick={() => setOpen(false)} />
        <div
          role="dialog"
          aria-label="Filtros"
          className={`absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-xl border-t border-border bg-background px-5 pb-28 pt-4 transition-transform duration-300 ${open ? "translate-y-0" : "translate-y-full"}`}
        >
          <div className="mb-6 flex items-center justify-between">
            <p className="display text-3xl">Filtros</p>
            <button type="button" onClick={() => setOpen(false)} className="-mr-2 grid size-11 place-items-center" aria-label="Fechar filtros">
              <CloseIcon className="size-6" />
            </button>
          </div>
          {filters}
          <div className="fixed inset-x-0 bottom-0 border-t border-border bg-background p-4">
            <button type="button" onClick={() => setOpen(false)} className="btn btn-primary w-full">
              Ver {filtered.length} {filtered.length === 1 ? "produto" : "produtos"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

