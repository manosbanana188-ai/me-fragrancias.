import { formatBRL } from "./format";

/** Combo da loja: o lojista liga/desliga, define quantidade e preço e escolhe os produtos no painel. */
export type ComboConfig = { enabled: boolean; qty: number; price: number };

export const DEFAULT_COMBO: ComboConfig = { enabled: true, qty: 3, price: 100 };

export const comboLabel = (c: ComboConfig) => `${c.qty} por ${formatBRL(c.price)}`;

export type CartLine = {
  key: string; // variante (produto + cor + tamanho)
  productId: string;
  variantId: string;
  slug: string;
  name: string;
  color: string | null;
  size: string;
  unitPrice: number;
  image: string | null;
  /** limite pelo estoque do tamanho (20 quando não controla estoque) */
  max: number;
  qty: number;
};

const cents = (n: number) => Math.round(n * 100);

/**
 * Fecha grupos de `qty` peças do combo pelo preço do combo. As mais caras entram no combo
 * (o cliente economiza mais); as que sobram pagam o preço normal.
 * O combo só é aplicado quando sai mais barato que o preço normal.
 * `inCombo` vem do servidor, então vale a escolha atual do painel, mesmo para sacolas antigas.
 */
export function cartTotals(lines: CartLine[], combo: ComboConfig, inCombo: (productId: string) => boolean) {
  const subtotal = lines.reduce((s, l) => s + cents(l.unitPrice) * l.qty, 0);
  const units = combo.enabled
    ? lines
        .filter((l) => inCombo(l.productId))
        .flatMap((l) => Array.from({ length: l.qty }, () => cents(l.unitPrice)))
        .sort((a, b) => b - a)
    : [];

  let discount = 0;
  let sets = 0;
  for (let i = 0; i + combo.qty <= units.length; i += combo.qty) {
    const normal = units.slice(i, i + combo.qty).reduce((s, v) => s + v, 0);
    const save = normal - cents(combo.price);
    if (save <= 0) break;
    discount += save;
    sets++;
  }

  const count = lines.reduce((s, l) => s + l.qty, 0);
  const comboUnits = units.length;
  return {
    count,
    comboUnits,
    sets,
    /** quantas peças faltam para fechar o próximo combo */
    missing: comboUnits === 0 ? combo.qty : (combo.qty - (comboUnits % combo.qty)) % combo.qty,
    subtotal: subtotal / 100,
    discount: discount / 100,
    total: (subtotal - discount) / 100,
  };
}
