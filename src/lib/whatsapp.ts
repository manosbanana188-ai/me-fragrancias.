import { formatBRL } from "./format";

export const waLink = (number: string, text: string) =>
  `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;

export function productMessage(opts: {
  storeName: string;
  name: string;
  color?: string | null;
  size: string;
  price: number;
  url: string;
}) {
  const title = opts.color ? `*${opts.name}* – ${opts.color}` : `*${opts.name}*`;
  return [
    `Olá, ${opts.storeName}! Tenho interesse neste produto:`,
    title,
    `Volume: ${opts.size}`,
    formatBRL(opts.price),
    opts.url,
  ].join("\n");
}

export const genericMessage = (storeName: string) =>
  `Olá, ${storeName}! Vim pelo site e queria tirar uma dúvida.`;

export function cartMessage(opts: {
  storeName: string;
  lines: { name: string; color: string | null; size: string; qty: number; unitPrice: number; url: string }[];
  subtotal: number;
  discount: number;
  total: number;
  comboLabel: string;
  sets: number;
}) {
  const items = opts.lines.map((l, i) => {
    const title = l.color ? `*${l.name}* – ${l.color}` : `*${l.name}*`;
    return [`${i + 1}. ${title}`, `   Volume: ${l.size} · Qtd: ${l.qty} · ${formatBRL(l.unitPrice * l.qty)}`, `   ${l.url}`].join("\n");
  });
  const totals = opts.discount > 0
    ? [
        `Subtotal: ${formatBRL(opts.subtotal)}`,
        `Combo ${opts.comboLabel}${opts.sets > 1 ? ` (x${opts.sets})` : ""}: -${formatBRL(opts.discount)}`,
        `*Total: ${formatBRL(opts.total)}*`,
      ]
    : [`*Total: ${formatBRL(opts.total)}*`];
  return [`Olá, ${opts.storeName}! Quero fazer este pedido:`, "", ...items, "", ...totals].join("\n");
}
