import "server-only";
import { revalidatePath } from "next/cache";

/** Vitrine inteira (home, categorias, produtos, sitemap) usa o layout raiz: revalida tudo de uma vez. */
export function revalidateStore(...paths: string[]) {
  for (const p of paths) revalidatePath(p);
  revalidatePath("/", "layout");
}
