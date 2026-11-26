"use client";
import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";

/** Fileira horizontal de produtos com setas (desktop) e arraste/scroll (celular). */
export function ProductRail({ title, eyebrow, href, children, accent }: { title: string; eyebrow?: string; href?: string; children: ReactNode; accent?: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const update = () => {
    const el = track.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 });
  };
  const scroll = (dir: 1 | -1) => {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  };

  const arrow = "grid size-11 place-items-center rounded-full border border-border text-text transition hover:border-primary hover:text-primary disabled:pointer-events-none disabled:opacity-30";

  return (
    <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 sm:pt-20">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          {eyebrow && <p className="eyebrow eyebrow-underline left mb-3">{eyebrow}</p>}
          <h2 className="display flex items-center gap-3 text-4xl sm:text-5xl">
            {title} {accent}
          </h2>
        </div>
        <div className="flex items-center gap-2">
          {href && (
            <Link href={href} className="mr-2 hidden items-center gap-2 text-sm font-semibold uppercase tracking-[0.14em] text-primary hover:underline sm:inline-flex">
              Ver tudo <ArrowRightIcon className="size-4" />
            </Link>
          )}
          <button type="button" onClick={() => scroll(-1)} disabled={edge.start} aria-label={`${title}: anteriores`} className={`${arrow} hidden md:grid`}>
            <ChevronLeftIcon className="size-5" />
          </button>
          <button type="button" onClick={() => scroll(1)} disabled={edge.end} aria-label={`${title}: próximos`} className={`${arrow} hidden md:grid`}>
            <ChevronRightIcon className="size-5" />
          </button>
        </div>
      </div>
      <div
        ref={track}
        onScroll={update}
        className="scrollbar-none -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-2 sm:-mx-6 sm:scroll-px-6 sm:gap-5 sm:px-6 [&>*]:w-[46%] [&>*]:shrink-0 [&>*]:snap-start sm:[&>*]:w-[31%] lg:[&>*]:w-[calc(25%-15px)]"
      >
        {children}
      </div>
      {href && (
        <Link href={href} className="btn btn-ghost mt-5 w-full sm:hidden">
          Ver tudo
        </Link>
      )}
    </section>
  );
}
