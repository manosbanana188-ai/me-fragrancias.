import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/admin/PageHeader";
import { ProductRowActions } from "@/components/admin/ProductRowActions";
import { MarkIcon, PlusIcon } from "@/components/icons";
import { DEFAULT_COMBO, comboLabel } from "@/lib/combo";
import { formatBRL, hasPromo } from "@/lib/format";
import { requireAdmin } from "@/lib/supabase/admin-guard";

export const metadata = { title: "Produtos" };

type Row = {
  id: string;
  name: string;
  slug: string;
  brand: string | null;
  price: number;
  promo_price: number | null;
  is_active: boolean;
  is_featured: boolean;
  in_combo: boolean;
  categories: { name: string } | null;
  product_images: { url: string; position: number }[];
  product_variants: { available: boolean }[];
};

export default async function ProductsAdminPage({ searchParams }: PageProps<"/painel/produtos">) {
  const { q, combo: comboParam } = await searchParams;
  const term = (Array.isArray(q) ? q[0] : q)?.trim() ?? "";
  const comboFilter = (Array.isArray(comboParam) ? comboParam[0] : comboParam) ?? "";
  const { supabase } = await requireAdmin();

  let query = supabase
    .from("products")
    .select("id, name, slug, brand, price, promo_price, is_active, is_featured, in_combo, categories(name), product_images(url, position), product_variants(available)")
    .order("created_at", { ascending: false });
  if (term) query = query.ilike("name", `%${term.replace(/[%_]/g, "")}%`);
  if (comboFilter === "sim") query = query.eq("in_combo", true);
  if (comboFilter === "nao") query = query.eq("in_combo", false);
  const [{ data }, { data: settings }] = await Promise.all([
    query,
    supabase.from("settings").select("combo_enabled, combo_qty, combo_price").eq("id", 1).maybeSingle(),
  ]);
  const combo = settings
    ? { enabled: Boolean(settings.combo_enabled), qty: Number(settings.combo_qty), price: Number(settings.combo_price) }
    : DEFAULT_COMBO;
  const label = comboLabel(combo);
  const filterHref = (v: string) => {
    const sp = new URLSearchParams();
    if (term) sp.set("q", term);
    if (v) sp.set("combo", v);
    const qs = sp.toString();
    return `/painel/produtos${qs ? `?${qs}` : ""}`;
  };
  const products = (data ?? []) as unknown as Row[];

  return (
    <>
      <PageHeader
        title="Produtos"
        subtitle="Tudo o que aparece na loja. Clique num produto para editar; passe o mouse nos botões para ver o que cada um faz."
        action={
          <Link href="/painel/produtos/novo" className="btn btn-primary">
            <PlusIcon className="size-4" /> Novo produto
          </Link>
        }
      />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <form className="w-full max-w-sm">
          {comboFilter && <input type="hidden" name="combo" value={comboFilter} />}
          <input name="q" defaultValue={term} placeholder="Buscar pelo nome..." className="input" aria-label="Buscar produtos" />
        </form>
        <nav aria-label="Filtrar pelo combo" className="flex flex-wrap gap-1.5">
          {[
            ["", "Todos"],
            ["sim", `No combo ${label}`],
            ["nao", "Fora do combo"],
          ].map(([v, text]) => (
            <Link
              key={v}
              href={filterHref(v)}
              aria-current={comboFilter === v ? "page" : undefined}
              className={`rounded-[var(--radius)] border px-3 py-2 text-xs font-semibold transition-colors ${comboFilter === v ? "border-primary bg-primary/10 text-primary" : "border-border text-muted hover:border-primary hover:text-primary"}`}
            >
              {text}
            </Link>
          ))}
        </nav>
      </div>
      {!combo.enabled && (
        <p className="mb-5 rounded-[var(--radius)] border border-border px-4 py-3 text-sm text-muted">
          O combo {label} está desligado em <Link href="/painel/configuracoes" className="text-primary underline underline-offset-4">Configurações</Link>. As marcações abaixo ficam salvas para quando você ligar.
        </p>
      )}

      {products.length === 0 ? (
        <div className="rounded-[var(--radius-md)] border border-dashed border-border p-12 text-center">
          <p className="text-muted">{term ? "Nenhum produto encontrado." : "Nenhum produto cadastrado ainda."}</p>
          <Link href="/painel/produtos/novo" className="btn btn-primary mt-5">Cadastrar o primeiro</Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {products.map((p) => {
            const img = [...p.product_images].sort((a, b) => a.position - b.position)[0];
            const available = p.product_variants.filter((v) => v.available).length;
            const hasPrice = Number(p.price) > 0;
            return (
              <li key={p.id} className="flex flex-col gap-4 rounded-[var(--radius-md)] border border-border bg-background p-3 sm:p-4 lg:flex-row lg:items-center">
                <Link href={`/painel/produtos/${p.id}`} className="flex min-w-0 flex-1 items-center gap-4">
                  <div className="relative size-20 shrink-0 overflow-hidden rounded-[var(--radius)] bg-surface">
                    {img ? (
                      <Image src={img.url} alt="" fill sizes="80px" className="object-cover" />
                    ) : (
                      <MarkIcon className="absolute inset-0 m-auto w-7 text-border" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{p.name}</p>
                    <p className="mt-0.5 truncate text-xs text-subtle">
                      {[p.categories?.name ?? "Sem categoria", p.brand].filter(Boolean).join(" · ")}
                    </p>
                    <p className="mt-1 text-sm">
                      {hasPrice ? (
                        <>
                          <span className="font-semibold text-primary">{formatBRL(Number(hasPromo(p) ? p.promo_price : p.price))}</span>
                          {hasPromo(p) && <span className="ml-2 text-xs text-subtle line-through">{formatBRL(Number(p.price))}</span>}
                        </>
                      ) : (
                        <span className="font-semibold text-danger">Sem preço</span>
                      )}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <Badge tone={p.is_active ? "ok" : "off"}>{p.is_active ? "Visível na loja" : "Oculto"}</Badge>
                      {p.is_featured && <Badge tone="star">Destaque</Badge>}
                      {p.in_combo && <Badge tone="star">Combo {label}</Badge>}
                      <Badge tone={available ? "neutral" : "warn"}>{available ? `${available} tamanhos disponíveis` : "Sem estoque"}</Badge>
                      {!img && <Badge tone="warn">Sem foto</Badge>}
                    </div>
                  </div>
                </Link>
                <ProductRowActions id={p.id} slug={p.slug} isActive={p.is_active} isFeatured={p.is_featured} inCombo={p.in_combo} comboLabel={label} hasPrice={hasPrice} />
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

function Badge({ tone, children }: { tone: "ok" | "off" | "star" | "warn" | "neutral"; children: React.ReactNode }) {
  const tones = {
    ok: "border-emerald-500/40 text-emerald-400",
    off: "border-border text-subtle",
    star: "border-primary/60 text-primary",
    warn: "border-danger/50 text-danger",
    neutral: "border-border text-muted",
  };
  return <span className={`rounded-[var(--radius-sm)] border px-1.5 py-0.5 text-xs font-semibold uppercase tracking-wider ${tones[tone]}`}>{children}</span>;
}
