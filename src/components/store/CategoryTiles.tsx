import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/icons";
import { Reveal } from "@/components/motion/Reveal";
import type { Category } from "@/lib/types";

/** Blocos de categoria: com foto quando a categoria já tem produto; senão, só tipografia. */
export function CategoryTiles({ categories, covers }: { categories: Category[]; covers: Record<string, string> }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-5">
      {categories.map((c, i) => {
        const cover = covers[c.id];
        const wide = i === categories.length - 1 && categories.length % 2 === 1;
        return (
          <Reveal key={c.id} delay={i * 0.06} className={wide ? "col-span-2 md:col-span-1" : ""}>
            <Link
              href={`/categoria/${c.slug}`}
              className={`group relative flex flex-col justify-end overflow-hidden rounded-[var(--radius)] border border-border/70 bg-surface p-4 transition-colors hover:border-primary ${
                wide ? "aspect-[8/3] md:aspect-[3/4]" : "aspect-[4/5] md:aspect-[3/4]"
              }`}
            >
              {cover ? (
                <>
                  <Image src={cover} alt="" fill sizes="(min-width: 768px) 20vw, 50vw" className="object-cover transition duration-700 ease-out group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                </>
              ) : (
                <div className="tape-stripes absolute -right-10 top-6 h-6 w-40 rotate-45 opacity-80 transition-transform duration-500 group-hover:translate-x-2" />
              )}
              <span className="relative font-brush text-sm text-primary">{String(i + 1).padStart(2, "0")}</span>
              <span className="display relative text-3xl transition-transform duration-300 group-hover:-translate-y-1 sm:text-4xl">{c.name}</span>
              <span className="relative mt-2 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-muted transition-colors group-hover:text-primary">
                Ver peças <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          </Reveal>
        );
      })}
    </div>
  );
}
