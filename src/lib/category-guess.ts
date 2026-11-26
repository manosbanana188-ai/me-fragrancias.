/**
 * Adivinha o tipo da fragrância pelo nome e confere se a categoria escolhida combina.
 * Categorias "genéricas" (Perfumes, Promoções...) aceitam qualquer fragrância.
 */
const TYPES: { label: string; words: string[] }[] = [
  { label: "árabe", words: ["arabe", "arabes"] },
  { label: "importado", words: ["importado", "importados", "importada", "importadas"] },
  { label: "feminino", words: ["feminino", "femininos", "feminina", "femininas"] },
  { label: "masculino", words: ["masculino", "masculinos", "masculina", "masculinas"] },
  { label: "unissex", words: ["unissex", "unisex"] },
];

const norm = (s: string) => ` ${s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ")} `;
const typesOf = (text: string) => {
  const t = norm(text);
  return TYPES.filter((ty) => ty.words.some((w) => t.includes(` ${w} `)));
};

export function categoryWarning<C extends { id: string; name: string }>(productName: string, categoryId: string, categories: C[]) {
  const found = typesOf(productName);
  if (found.length !== 1) return null; // nome sem tipo claro (ou com dois): não dá palpite
  const type = found[0];
  const matches = categories.filter((c) => typesOf(c.name).some((t) => t.label === type.label));
  if (!matches.length) return null; // a loja não tem categoria pra esse tipo
  const current = categories.find((c) => c.id === categoryId);
  if (current) {
    if (matches.some((m) => m.id === current.id)) return null;
    if (typesOf(current.name).length === 0) return null; // categoria genérica (ex.: Perfumes) aceita tudo
  }
  return { type: type.label, current: current?.name ?? null, suggestion: matches[0] };
}
