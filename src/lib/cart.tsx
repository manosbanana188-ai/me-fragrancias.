"use client";
import { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore } from "react";
import { cartTotals, comboLabel, type CartLine, type ComboConfig } from "./combo";

const KEY = "loja-sacola-v1";

type Cart = {
  lines: CartLine[];
  /** combo atual do painel (desligado = enabled false) */
  combo: ComboConfig & { label: string };
  inCombo: (productId: string) => boolean;
  totals: ReturnType<typeof cartTotals>;
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (line: Omit<CartLine, "qty">) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
};

const CartContext = createContext<Cart | null>(null);

// a sacola fica salva no aparelho: se o cliente sair e voltar, os itens continuam
const EMPTY: CartLine[] = [];
let current: CartLine[] | null = null;
const listeners = new Set<() => void>();

function read(): CartLine[] {
  if (current) return current;
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    current = Array.isArray(parsed) ? parsed.filter((l) => l && typeof l.key === "string" && l.qty > 0) : EMPTY;
  } catch {
    current = EMPTY; // sem armazenamento (aba anônima etc.): a sacola vale só nesta visita
  }
  return current!;
}

function write(update: (cur: CartLine[]) => CartLine[]) {
  current = update(read());
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    // ignora
  }
  listeners.forEach((fn) => fn());
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      current = null;
      fn();
    }
  };
  window.addEventListener("storage", onStorage); // outra aba mexeu na sacola
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", onStorage);
  };
}

export function CartProvider({ children, combo, comboIds }: { children: React.ReactNode; combo: ComboConfig; comboIds: string[] }) {
  const lines = useSyncExternalStore(subscribe, read, () => EMPTY);
  const [open, setOpen] = useState(false);

  const add = useCallback((line: Omit<CartLine, "qty">) => {
    write((cur) => {
      const found = cur.find((l) => l.key === line.key);
      if (found) return cur.map((l) => (l.key === line.key ? { ...l, ...line, qty: Math.min(l.qty + 1, line.max) } : l));
      return line.max > 0 ? [...cur, { ...line, qty: 1 }] : cur;
    });
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    write((cur) => (qty <= 0 ? cur.filter((l) => l.key !== key) : cur.map((l) => (l.key === key ? { ...l, qty: Math.min(qty, l.max ?? 20) } : l))));
  }, []);

  const remove = useCallback((key: string) => write((cur) => cur.filter((l) => l.key !== key)), []);
  const clear = useCallback(() => write(() => []), []);

  const ids = useMemo(() => new Set(comboIds), [comboIds]);
  const inCombo = useCallback((productId: string) => combo.enabled && ids.has(productId), [combo.enabled, ids]);
  const comboFull = useMemo(() => ({ ...combo, label: comboLabel(combo) }), [combo]);

  const value = useMemo(
    () => ({ lines, combo: comboFull, inCombo, totals: cartTotals(lines, combo, inCombo), open, setOpen, add, setQty, remove, clear }),
    [lines, comboFull, combo, inCombo, open, add, setQty, remove, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart fora do CartProvider");
  return ctx;
}
