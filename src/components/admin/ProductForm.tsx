"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { categoryWarning } from "@/lib/category-guess";
import { comboLabel, type ComboConfig } from "@/lib/combo";
import { saveProduct, type ProductInput } from "@/lib/actions/products";
import { compareSizes, formatBRL, slugify } from "@/lib/format";
import type { Category, ProductFull } from "@/lib/types";
import { ImageUploader, type EditableImage } from "./ImageUploader";
import { VariantGrid, cellKey, type VariantState } from "./VariantGrid";

const toMoney = (s: string) => {
  const n = Number(s.replace(/\./g, "").replace(",", "."));
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : NaN;
};
const fromMoney = (n: number | null | undefined) => (n == null ? "" : Number(n).toFixed(2).replace(".", ","));

function initialVariants(p?: ProductFull): VariantState {
  if (!p) return { colors: [], sizes: [], cells: {} };
  const colors: string[] = [];
  const sizes: string[] = [];
  const cells: VariantState["cells"] = {};
  for (const v of p.product_variants) {
    if (v.color && !colors.includes(v.color)) colors.push(v.color);
    if (!sizes.includes(v.size)) sizes.push(v.size);
    cells[cellKey(v.color, v.size)] = { available: v.available, stock: v.stock };
  }
  sizes.sort(compareSizes);
  // tamanhos que existem para uma cor mas não para outra ficam marcados como indisponíveis
  for (const c of colors.length ? colors : [null]) for (const s of sizes) cells[cellKey(c, s)] ??= { available: false, stock: null };
  return { colors, sizes, cells };
}

export function ProductForm({ product, categories, brands, combo }: { product?: ProductFull; categories: Category[]; brands: string[]; combo: ComboConfig }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(product));
  const [description, setDescription] = useState(product?.description ?? "");
  const [brand, setBrand] = useState(product?.brand ?? "");
  const [categoryId, setCategoryId] = useState(product?.category_id ?? "");
  const [price, setPrice] = useState(fromMoney(product?.price));
  const [promo, setPromo] = useState(fromMoney(product?.promo_price));
  const [isActive, setIsActive] = useState(product?.is_active ?? true);
  const [isFeatured, setIsFeatured] = useState(product?.is_featured ?? false);
  const [inCombo, setInCombo] = useState(product?.in_combo ?? false);
  const [images, setImages] = useState<EditableImage[]>(
    () => product?.product_images.map((i) => ({ key: i.id, url: i.url, color: i.color })) ?? [],
  );
  const [variants, setVariants] = useState<VariantState>(() => initialVariants(product));

  const uploading = images.some((i) => !i.url && !i.error);
  const effectiveSlug = slugTouched ? slug : slugify(name);
  const catWarning = categoryWarning(name, categoryId, categories);

  const variantRows = useMemo(() => {
    const rows: ProductInput["variants"] = [];
    for (const c of variants.colors.length ? variants.colors : [null])
      for (const s of variants.sizes) {
        const cell = variants.cells[cellKey(c, s)] ?? { available: true, stock: null };
        rows.push({ color: c, size: s, available: cell.available, stock: cell.stock });
      }
    return rows;
  }, [variants]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const priceN = toMoney(price);
    const promoN = promo.trim() ? toMoney(promo) : null;
    if (!Number.isFinite(priceN)) return setError("Preço inválido.");
    if (promoN != null && !Number.isFinite(promoN)) return setError("Preço promocional inválido.");

    const input: ProductInput = {
      id: product?.id,
      name,
      slug: effectiveSlug,
      description,
      brand,
      category_id: categoryId || null,
      price: priceN,
      promo_price: promoN,
      is_active: isActive,
      is_featured: isFeatured,
      in_combo: inCombo,
      images: images.filter((i) => i.url).map((i) => ({ url: i.url!, color: i.color && variants.colors.includes(i.color) ? i.color : null })),
      variants: variantRows,
    };
    start(async () => {
      const r = await saveProduct(input);
      if (!r.ok) {
        setError(r.error);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      router.push("/painel/produtos");
      router.refresh();
    });
  };

  const section = "rounded-[var(--radius-md)] border border-border bg-background p-4 sm:p-6";

  return (
    <form onSubmit={submit} className="space-y-6 pb-24">
      {error && <p role="alert" className="rounded-[var(--radius)] border border-danger/50 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p>}

      <section className={section}>
        <SectionHead n={1} title="Informações" text="O básico que o cliente vê na página do produto." />
        <div className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label htmlFor="name" className="label">Nome</label>
            <input id="name" required value={name} onChange={(e) => setName(e.target.value)} className="input" placeholder="Ex.: Oud Noturno" />
            <Hint>Aparece na loja e no resumo do pedido.</Hint>
          </div>
          <div>
            <label htmlFor="slug" className="label">Endereço (slug)</label>
            <div className="flex items-center rounded-[var(--radius)] border border-border bg-background focus-within:border-primary">
              <span className="pl-3 text-sm text-subtle">/produto/</span>
              <input
                id="slug"
                value={effectiveSlug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(slugify(e.target.value));
                }}
                className="min-h-[2.75rem] w-full bg-transparent px-1 text-base text-text focus:outline-none"
              />
            </div>
            <Hint>É o final do link do produto. Já é preenchido sozinho pelo nome.</Hint>
          </div>
          <div>
            <label htmlFor="category" className="label">Categoria</label>
            <select id="category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="input">
              <option value="">Sem categoria</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            {catWarning ? (
              <div role="alert" className="mt-2 rounded-[var(--radius)] border border-primary/60 bg-primary/10 px-3 py-2.5 text-sm text-text">
                <p>
                  <strong className="text-primary">Categoria errada?</strong> Confira se a categoria corresponde a este perfume ({catWarning.type}).
                  {catWarning.current ? <>, mas está em <strong>{catWarning.current}</strong>.</> : <>, e está sem categoria.</>}
                </p>
                <button type="button" onClick={() => setCategoryId(catWarning.suggestion.id)} className="mt-2 font-bold uppercase tracking-[0.1em] text-primary underline underline-offset-4 hover:text-primary-hover">
                  Mudar para {catWarning.suggestion.name}
                </button>
              </div>
            ) : (
              <Hint>Em qual menu da loja o produto aparece.</Hint>
            )}
          </div>
          <div>
            <label htmlFor="brand" className="label">Marca</label>
            <input id="brand" list="brands" value={brand} onChange={(e) => setBrand(e.target.value)} className="input" placeholder="ME Fragrâncias" />
            <datalist id="brands">
              {brands.map((b) => (
                <option key={b} value={b} />
              ))}
            </datalist>
            <Hint>Usada no filtro de marcas da loja.</Hint>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="price" className="label">Preço (R$)</label>
              <input id="price" required inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} className="input" placeholder="119,90" />
            </div>
            <div>
              <label htmlFor="promo" className="label">Promoção (R$)</label>
              <input id="promo" inputMode="decimal" value={promo} onChange={(e) => setPromo(e.target.value)} className="input" placeholder="opcional" />
            </div>
            <p className="col-span-2 -mt-1 text-xs text-subtle">Em promoção, o preço normal aparece riscado e o promocional em destaque. Deixe vazio se não tiver promoção.</p>
          </div>
          <div className="md:col-span-2">
            <label htmlFor="description" className="label">Descrição</label>
            <textarea id="description" rows={4} value={description} onChange={(e) => setDescription(e.target.value)} className="input" placeholder="Tecido, caimento, detalhes da estampa..." />
            <Hint>Conte o que faz o cliente querer a peça: tecido, caimento, detalhes.</Hint>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 md:col-span-2">
            <Toggle checked={isActive} onChange={setIsActive} label="Visível na loja" text="Desligado, o produto fica salvo aqui mas o cliente não vê." />
            <Toggle checked={isFeatured} onChange={setIsFeatured} label="Destaque" text="Aparece na seção Destaques da página inicial, com a estrela." />
            <div className="sm:col-span-2">
              <Toggle
                checked={inCombo}
                onChange={setInCombo}
                label={`Combo ${comboLabel(combo)}`}
                text={
                  combo.enabled
                    ? `Ligado, a peça ganha o selo do combo e entra na conta: o cliente leva ${combo.qty} peças marcadas e paga ${formatBRL(combo.price)}. Deixe desligado nas que ficam fora da promoção (ex.: fio egípcio).`
                    : "O combo está desligado em Configurações. A escolha fica salva e vale quando você ligar o combo de novo."
                }
              />
            </div>
          </div>
        </div>
      </section>

      <section className={section}>
        <SectionHead n={2} title="Fotos" text="A primeira foto é a capa e também a imagem que aparece quando o link é compartilhado." />
        <ImageUploader images={images} colors={variants.colors} onChange={setImages} />
      </section>

      <section className={section}>
        <SectionHead n={3} title="Concentrações e volumes" text="Informe as concentrações, os volumes e a disponibilidade. O cliente só consegue pedir o que estiver disponível." />
        <VariantGrid value={variants} onChange={setVariants} />
      </section>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 backdrop-blur-md md:left-60">
        <div className="flex items-center justify-end gap-3 px-4 py-3 sm:px-8">
          {uploading && <span className="mr-auto text-xs text-muted">Aguardando fotos terminarem de enviar...</span>}
          <Link href="/painel/produtos" className="btn btn-ghost">Cancelar</Link>
          <button disabled={pending || uploading} className="btn btn-primary">{pending ? "Salvando..." : "Salvar produto"}</button>
        </div>
      </div>
    </form>
  );
}

function Toggle({ checked, onChange, label, text }: { checked: boolean; onChange: (v: boolean) => void; label: string; text: string }) {
  return (
    <div className="flex items-start gap-3 rounded-[var(--radius)] border border-border p-3">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? "bg-primary" : "bg-border"}`}
      >
        <span className={`absolute top-0.5 size-5 rounded-full bg-background transition-all ${checked ? "left-[22px]" : "left-0.5"}`} />
      </button>
      <div>
        <p className="text-sm font-semibold">
          {label} <span className={`ml-1 text-xs font-normal ${checked ? "text-primary" : "text-subtle"}`}>{checked ? "Ligado" : "Desligado"}</span>
        </p>
        <p className="mt-0.5 text-xs text-subtle">{text}</p>
      </div>
    </div>
  );
}

function Hint({ children }: { children: React.ReactNode }) {
  return <p className="mt-1.5 text-xs text-subtle">{children}</p>;
}

function SectionHead({ n, title, text }: { n: number; title: string; text: string }) {
  return (
    <div className="mb-5 flex gap-3">
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary font-bold text-on-primary">{n}</span>
      <div>
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="text-sm text-muted">{text}</p>
      </div>
    </div>
  );
}
