import type { Metadata } from "next";
import Link from "next/link";
import { ProductGrid } from "@/components/store/ProductCard";
import { searchProducts } from "@/lib/queries";

export const metadata: Metadata = { title: "Busca", robots: { index: false } };

export default async function SearchPage({ searchParams }: PageProps<"/busca">) {
  const { q } = await searchParams;
  const term = (Array.isArray(q) ? q[0] : q)?.trim() ?? "";
  const results = term ? await searchProducts(term) : [];

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
      <p className="eyebrow eyebrow-underline left mb-4">Busca</p>
      <h1 className="display mb-2 text-[clamp(2.5rem,8vw,4.5rem)]">{term ? `"${term}"` : "O que você procura?"}</h1>
      <form action="/busca" role="search" className="mb-8 mt-6 flex max-w-lg gap-2">
        <input name="q" defaultValue={term} placeholder="Perfume, marca, fragrância…" className="input" aria-label="Buscar" />
        <button className="btn btn-primary shrink-0">Buscar</button>
      </form>
      {term && (
        <p className="mb-6 text-sm text-subtle">
          {results.length} {results.length === 1 ? "resultado" : "resultados"}
        </p>
      )}
      {results.length > 0 ? (
        <ProductGrid products={results} priorityCount={4} />
      ) : term ? (
        <div className="rounded-[var(--radius)] border border-dashed border-border px-6 py-16 text-center">
          <p className="display text-3xl">Nada encontrado</p>
          <p className="mt-2 text-sm text-muted">Tente outro termo ou veja a coleção completa.</p>
          <Link href="/produtos" className="btn btn-primary mt-6">Ver todos os produtos</Link>
        </div>
      ) : null}
    </div>
  );
}
