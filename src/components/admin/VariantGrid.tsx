"use client";
import { useState } from "react";
import { CloseIcon, PlusIcon } from "@/components/icons";

export type Cell = { available: boolean; stock: number | null };
export type VariantState = { colors: string[]; sizes: string[]; cells: Record<string, Cell> };

export const cellKey = (color: string | null, size: string) => `${color ?? ""}|${size}`;

const PRESETS = {
  frascos: ["30 ml", "50 ml", "100 ml"],
  amostras: ["2 ml", "5 ml", "10 ml"],
};

export function VariantGrid({ value, onChange }: { value: VariantState; onChange: (v: VariantState) => void }) {
  const [newColor, setNewColor] = useState("");
  const [newSize, setNewSize] = useState("");
  const rows: (string | null)[] = value.colors.length ? value.colors : [null];

  const get = (color: string | null, size: string): Cell => value.cells[cellKey(color, size)] ?? { available: true, stock: null };
  const set = (color: string | null, size: string, patch: Partial<Cell>) =>
    onChange({ ...value, cells: { ...value.cells, [cellKey(color, size)]: { ...get(color, size), ...patch } } });

  const addSizes = (sizes: string[]) => {
    const merged = [...value.sizes];
    for (const s of sizes) if (s && !merged.includes(s)) merged.push(s);
    onChange({ ...value, sizes: merged });
  };
  const addColor = () => {
    const c = newColor.trim();
    if (!c || value.colors.some((x) => x.toLowerCase() === c.toLowerCase())) return;
    // a primeira cor herda o que estava em "sem cor"
    const cells = { ...value.cells };
    if (value.colors.length === 0) for (const s of value.sizes) if (cells[cellKey(null, s)]) cells[cellKey(c, s)] = cells[cellKey(null, s)];
    onChange({ ...value, colors: [...value.colors, c], cells });
    setNewColor("");
  };
  const removeColor = (c: string) => onChange({ ...value, colors: value.colors.filter((x) => x !== c) });
  const removeSize = (s: string) => onChange({ ...value, sizes: value.sizes.filter((x) => x !== s) });
  const setRow = (color: string | null, available: boolean) => {
    const cells = { ...value.cells };
    for (const s of value.sizes) cells[cellKey(color, s)] = { ...get(color, s), available };
    onChange({ ...value, cells });
  };
  const setCol = (size: string, available: boolean) => {
    const cells = { ...value.cells };
    for (const c of rows) cells[cellKey(c, size)] = { ...get(c, size), available };
    onChange({ ...value, cells });
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <p className="label">Concentrações</p>
          <p className="mb-2 text-xs text-subtle">Digite a concentração (ex.: Eau de Parfum). Quando houver apenas uma, você também pode informá-la na descrição.</p>
          <div className="flex flex-wrap gap-2">
            {value.colors.map((c) => (
              <span key={c} className="inline-flex h-9 items-center gap-1 rounded-[var(--radius)] border border-border pl-3 pr-1 text-sm">
                {c}
                <button type="button" onClick={() => removeColor(c)} className="grid size-7 place-items-center text-subtle hover:text-danger" aria-label={`Remover cor ${c}`}>
                  <CloseIcon className="size-3.5" />
                </button>
              </span>
            ))}
            <span className="flex gap-1">
              <input
                value={newColor}
                onChange={(e) => setNewColor(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addColor())}
                placeholder="Ex.: Eau de Parfum"
                className="input h-9 min-h-0 w-32 py-0 text-sm"
                aria-label="Nova cor"
              />
              <button type="button" onClick={addColor} className="grid size-9 place-items-center rounded-[var(--radius)] border border-border hover:border-primary hover:text-primary" aria-label="Adicionar cor">
                <PlusIcon className="size-4" />
              </button>
            </span>
          </div>
          {value.colors.length === 0 && <p className="mt-2 text-xs text-subtle">Sem concentrações: o cliente escolhe apenas o volume.</p>}
        </div>

        <div>
          <p className="label">Volumes</p>
          <p className="mb-2 text-xs text-subtle">Use um atalho pronto ou digite um volume e aperte +.</p>
          <div className="mb-2 flex flex-wrap gap-2">
            <button type="button" onClick={() => addSizes(PRESETS.frascos)} className="h-9 rounded-[var(--radius)] border border-primary/60 px-3 text-xs font-semibold text-primary hover:bg-primary hover:text-on-primary">
              + Frascos (30–100 ml)
            </button>
            <button type="button" onClick={() => addSizes(PRESETS.amostras)} className="h-9 rounded-[var(--radius)] border border-primary/60 px-3 text-xs font-semibold text-primary hover:bg-primary hover:text-on-primary">
              + Amostras (2–10 ml)
            </button>
            <button type="button" onClick={() => addSizes(["Único"])} className="h-9 rounded-[var(--radius)] border border-border px-3 text-xs font-semibold text-muted hover:border-primary hover:text-primary">
              + Volume único
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {value.sizes.map((s) => (
              <span key={s} className="inline-flex h-9 items-center gap-1 rounded-[var(--radius)] border border-border pl-3 pr-1 text-sm font-semibold">
                {s}
                <button type="button" onClick={() => removeSize(s)} className="grid size-7 place-items-center text-subtle hover:text-danger" aria-label={`Remover volume ${s}`}>
                  <CloseIcon className="size-3.5" />
                </button>
              </span>
            ))}
            <span className="flex gap-1">
              <input
                value={newSize}
                onChange={(e) => setNewSize(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addSizes([newSize.trim()]);
                    setNewSize("");
                  }
                }}
                placeholder="Outro"
                className="input h-9 min-h-0 w-20 py-0 text-sm"
                aria-label="Novo volume"
              />
              <button
                type="button"
                onClick={() => {
                  addSizes([newSize.trim()]);
                  setNewSize("");
                }}
                className="grid size-9 place-items-center rounded-[var(--radius)] border border-border hover:border-primary hover:text-primary"
                aria-label="Adicionar volume"
              >
                <PlusIcon className="size-4" />
              </button>
            </span>
          </div>
        </div>
      </div>

      {value.sizes.length === 0 && (
        <p className="rounded-[var(--radius)] border border-dashed border-border p-4 text-center text-sm text-muted">Adicione os volumes acima para montar a tabela de disponibilidade.</p>
      )}

      {value.sizes.length > 0 && (
        <div className="overflow-x-auto rounded-[var(--radius-md)] border border-border">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-surface">
                <th className="sticky left-0 z-10 bg-surface px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider text-subtle">Concentração / Volume</th>
                {value.sizes.map((s) => {
                  const all = rows.every((c) => get(c, s).available);
                  return (
                    <th key={s} className="px-1.5 py-2 text-center">
                      <button type="button" onClick={() => setCol(s, !all)} className="w-full font-bold hover:text-primary" title="Alternar coluna inteira">
                        {s}
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => {
                const all = value.sizes.every((s) => get(c, s).available);
                return (
                  <tr key={c ?? "_"} className="border-t border-border">
                    <th className="sticky left-0 z-10 bg-background px-3 py-2 text-left font-medium">
                      <button type="button" onClick={() => setRow(c, !all)} className="whitespace-nowrap hover:text-primary" title="Alternar linha inteira">
                        {c ?? "Sem cor"}
                      </button>
                    </th>
                    {value.sizes.map((s) => {
                      const cell = get(c, s);
                      return (
                        <td key={s} className="px-1.5 py-2 align-top">
                          <div className="flex min-w-20 flex-col items-center gap-1">
                            <button
                              type="button"
                              onClick={() => set(c, s, { available: !cell.available })}
                              aria-pressed={cell.available}
                              aria-label={`${c ?? ""} ${s}: ${cell.available ? "disponível" : "indisponível"}`}
                              className={`h-8 w-full rounded-[var(--radius)] px-1 text-xs font-bold uppercase transition-colors ${
                                cell.available ? "bg-primary text-on-primary" : "border border-border text-subtle line-through"
                              }`}
                            >
                              {cell.available ? "Disponível" : "Esgotado"}
                            </button>
                            <input
                              inputMode="numeric"
                              value={cell.stock ?? ""}
                              onChange={(e) => {
                                const v = e.target.value.replace(/\D/g, "");
                                set(c, s, { stock: v === "" ? null : Number(v) });
                              }}
                              placeholder="qtd."
                              aria-label={`Estoque ${c ?? ""} ${s}`}
                              className="h-7 w-full rounded-[var(--radius-sm)] border border-border bg-background px-1 text-center text-xs text-text placeholder:text-subtle/70 focus:border-primary focus:outline-none"
                            />
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <div className="rounded-[var(--radius)] border border-border bg-surface/50 p-3 text-xs leading-relaxed text-muted">
        <p className="mb-1 font-semibold text-text">Como usar a tabela</p>
        <ul className="list-inside list-disc space-y-0.5">
          <li>Toque em <strong className="text-primary">Disponível</strong> / <strong>Esgotado</strong> para trocar. Esgotado aparece riscado na loja e o cliente não consegue escolher.</li>
          <li>Toque no nome da cor ou do volume para trocar a linha ou a coluna inteira de uma vez.</li>
          <li>&quot;qtd.&quot; é opcional: se informar 3 ou menos, a loja avisa &quot;últimas unidades&quot;.</li>
        </ul>
      </div>
    </div>
  );
}
