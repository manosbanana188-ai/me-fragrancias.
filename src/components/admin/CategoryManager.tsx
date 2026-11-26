"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ChevronLeftIcon, ChevronRightIcon, PlusIcon, TrashIcon } from "@/components/icons";
import { deleteCategory, reorderCategories, saveCategory } from "@/lib/actions/categories";
import type { Category } from "@/lib/types";

export function CategoryManager({ categories, counts }: { categories: Category[]; counts: Record<string, number> }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [edits, setEdits] = useState<Record<string, { name: string; slug: string }>>({});
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, after?: () => void) =>
    start(async () => {
      setError(null);
      const r = await fn();
      if (!r.ok) setError(r.error ?? "Erro");
      else {
        after?.();
        router.refresh();
      }
    });

  const move = (i: number, dir: -1 | 1) => {
    const ids = categories.map((c) => c.id);
    const j = i + dir;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    run(() => reorderCategories(ids));
  };

  return (
    <div className="max-w-3xl space-y-6">
      {error && <p role="alert" className="rounded-[var(--radius)] border border-danger/50 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p>}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          run(() => saveCategory({ name: newName }), () => setNewName(""));
        }}
        className="flex gap-2"
      >
        <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Nova categoria (ex.: Bonés)" className="input" aria-label="Nome da nova categoria" />
        <button disabled={pending || !newName.trim()} className="btn btn-primary shrink-0">
          <PlusIcon className="size-4" /> Adicionar
        </button>
      </form>

      <ul className="divide-y divide-border rounded-[var(--radius-md)] border border-border bg-background">
        {categories.map((c, i) => {
          const edit = edits[c.id] ?? { name: c.name, slug: c.slug };
          const dirty = edit.name !== c.name || edit.slug !== c.slug;
          return (
            <li key={c.id} className="flex flex-wrap items-center gap-3 p-3 sm:flex-nowrap">
              <div className="flex gap-1 sm:flex-col">
                <button type="button" disabled={pending || i === 0} onClick={() => move(i, -1)} title="Mover para cima no menu da loja" className="flex h-8 items-center gap-1 rounded-[var(--radius)] border border-border px-2 text-xs font-semibold text-muted hover:border-primary hover:text-primary disabled:opacity-30">
                  <ChevronLeftIcon className="size-3.5 rotate-90" /> Subir
                </button>
                <button type="button" disabled={pending || i === categories.length - 1} onClick={() => move(i, 1)} title="Mover para baixo no menu da loja" className="flex h-8 items-center gap-1 rounded-[var(--radius)] border border-border px-2 text-xs font-semibold text-muted hover:border-primary hover:text-primary disabled:opacity-30">
                  <ChevronRightIcon className="size-3.5 rotate-90" /> Descer
                </button>
              </div>
              <div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-2">
                <input value={edit.name} onChange={(e) => setEdits({ ...edits, [c.id]: { ...edit, name: e.target.value } })} className="input" aria-label="Nome" />
                <div className="flex items-center rounded-[var(--radius)] border border-border focus-within:border-primary">
                  <span className="pl-3 text-xs text-subtle">/categoria/</span>
                  <input value={edit.slug} onChange={(e) => setEdits({ ...edits, [c.id]: { ...edit, slug: e.target.value } })} className="min-h-[2.75rem] w-full bg-transparent px-1 text-sm text-text focus:outline-none" aria-label="Slug" />
                </div>
              </div>
              <span className="w-20 text-center text-xs text-subtle">{counts[c.id] ?? 0} produtos</span>
              <div className="flex items-center gap-1.5">
                {dirty && (
                  <button type="button" disabled={pending} onClick={() => run(() => saveCategory({ id: c.id, ...edit }))} className="btn btn-primary min-h-10 px-3 text-xs">
                    Salvar mudança
                  </button>
                )}
                {confirmId === c.id ? (
                  <>
                    <button type="button" disabled={pending} onClick={() => run(() => deleteCategory(c.id), () => setConfirmId(null))} className="h-10 rounded-[var(--radius)] bg-danger px-3 text-xs font-bold text-black">
                      Excluir
                    </button>
                    <button type="button" onClick={() => setConfirmId(null)} className="h-10 px-2 text-xs text-muted">Cancelar</button>
                  </>
                ) : (
                  <button type="button" onClick={() => setConfirmId(c.id)} title="Apagar esta categoria (os produtos continuam salvos)" className="flex h-10 items-center gap-1.5 rounded-[var(--radius)] border border-border px-3 text-xs font-semibold text-muted hover:border-danger hover:text-danger" aria-label={`Excluir ${c.name}`}>
                    <TrashIcon className="size-4" /> Excluir
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <div className="rounded-[var(--radius)] border border-border bg-surface/50 p-3 text-xs leading-relaxed text-muted">
        <ul className="list-inside list-disc space-y-0.5">
          <li>Para renomear, mude o texto e clique em <strong className="text-primary">Salvar mudança</strong>.</li>
          <li>Use <strong>Subir</strong> e <strong>Descer</strong> para mudar a ordem do menu da loja.</li>
          <li>Ao excluir uma categoria, os produtos dela continuam cadastrados; só ficam sem categoria.</li>
        </ul>
      </div>
    </div>
  );
}
