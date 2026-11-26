const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export const formatBRL = (value: number) => brl.format(value).replace(/ /g, " ");

export function slugify(input: string) {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const finalPrice = (p: { price: number; promo_price: number | null }) =>
  p.promo_price != null && p.promo_price < p.price ? p.promo_price : p.price;

export const hasPromo = (p: { price: number; promo_price: number | null }) =>
  p.promo_price != null && p.promo_price < p.price;

/** Ordem natural de tamanhos: PP < P < M < G < GG < XG < XGG, numéricos em ordem crescente. */
const SIZE_ORDER = ["PP", "P", "M", "G", "GG", "XG", "XGG", "G1", "G2", "G3", "U", "ÚNICO"];
export function compareSizes(a: string, b: string) {
  const na = Number(a), nb = Number(b);
  if (!Number.isNaN(na) && !Number.isNaN(nb)) return na - nb;
  const ia = SIZE_ORDER.indexOf(a.toUpperCase()), ib = SIZE_ORDER.indexOf(b.toUpperCase());
  if (ia !== -1 || ib !== -1) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  return a.localeCompare(b, "pt-BR", { numeric: true });
}

export const instagramUrl = (handle?: string | null) =>
  `https://instagram.com/${(handle ?? "").replace(/^@/, "")}`;
