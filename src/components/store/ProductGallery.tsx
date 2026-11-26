"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon, MarkIcon } from "@/components/icons";
import type { ProductImage } from "@/lib/types";

export function ProductGallery({ images, name, featured }: { images: ProductImage[]; name: string; featured: boolean }) {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  const track = useRef<HTMLDivElement>(null);

  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    const next = (i + images.length) % images.length;
    el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
    setIndex(next);
  };

  const onScroll = () => {
    const el = track.current;
    if (el) setIndex(Math.round(el.scrollLeft / el.clientWidth));
  };

  if (images.length === 0) {
    return (
      <div className="grid aspect-[4/5] place-items-center rounded-[var(--radius)] border border-border bg-surface text-border">
        <MarkIcon className="w-20" />
      </div>
    );
  }

  return (
    <div className="lg:sticky lg:top-24">
      <div className="relative overflow-hidden rounded-[var(--radius)] border border-border/70 bg-surface">
        <div ref={track} onScroll={onScroll} className="scrollbar-none flex aspect-[4/5] snap-x snap-mandatory overflow-x-auto">
          {images.map((img, i) => (
            <button
              key={img.id}
              type="button"
              onClick={() => {
                setIndex(i);
                setZoom(true);
              }}
              aria-label={`Ampliar foto ${i + 1}`}
              className="relative h-full w-full shrink-0 cursor-zoom-in snap-center"
            >
              <Image
                src={img.url}
                alt={i === 0 ? name : `${name}, foto ${i + 1}`}
                fill
                priority={i === 0}
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </button>
          ))}
        </div>

        {featured && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-background/85 px-2.5 py-1.5 font-brush text-sm text-primary backdrop-blur-sm">
            <MarkIcon className="w-4" /> Destaque
          </span>
        )}

        {images.length > 1 && (
          <>
            <button type="button" onClick={() => go(index - 1)} aria-label="Foto anterior" className="absolute left-2 top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-background/80 text-text backdrop-blur-sm transition hover:text-primary md:grid">
              <ChevronLeftIcon className="size-5" />
            </button>
            <button type="button" onClick={() => go(index + 1)} aria-label="Próxima foto" className="absolute right-2 top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-background/80 text-text backdrop-blur-sm transition hover:text-primary md:grid">
              <ChevronRightIcon className="size-5" />
            </button>
            <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5 md:hidden">
              {images.map((img, i) => (
                <span key={img.id} className={`h-1.5 rounded-full transition-all ${i === index ? "w-5 bg-primary" : "w-1.5 bg-text/50"}`} />
              ))}
            </div>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="mt-3 hidden grid-cols-5 gap-2 md:grid">
          {images.map((img, i) => (
            <button
              key={img.id}
              type="button"
              onClick={() => go(i)}
              aria-label={`Ver foto ${i + 1}`}
              aria-current={i === index}
              className={`relative aspect-square overflow-hidden rounded-[var(--radius-sm)] border-2 transition ${i === index ? "border-primary" : "border-transparent opacity-60 hover:opacity-100"}`}
            >
              <Image src={img.url} alt="" fill sizes="100px" className="object-cover" />
            </button>
          ))}
        </div>
      )}

      {zoom && <Lightbox images={images} name={name} start={index} onClose={(i) => { setZoom(false); go(i); }} />}
    </div>
  );
}

/** Foto em tela cheia: arrasta para o lado para trocar, pinça para dar zoom, X ou Esc para fechar. */
function Lightbox({ images, name, start, onClose }: { images: ProductImage[]; name: string; start: number; onClose: (index: number) => void }) {
  const track = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [index, setIndex] = useState(start);

  useEffect(() => {
    const el = track.current;
    if (el) el.scrollLeft = start * el.clientWidth;
    closeRef.current?.focus();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [start]);

  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    const next = (i + images.length) % images.length;
    el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
    setIndex(next);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose(index);
      if (e.key === "ArrowLeft") go(index - 1);
      if (e.key === "ArrowRight") go(index + 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={`Fotos de ${name}`} className="fixed inset-0 z-[90] bg-black">
      <div
        ref={track}
        onScroll={() => {
          const el = track.current;
          if (el) setIndex(Math.round(el.scrollLeft / el.clientWidth));
        }}
        className="scrollbar-none flex h-full snap-x snap-mandatory overflow-x-auto"
      >
        {images.map((img, i) => (
          <div key={img.id} className="relative h-full w-full shrink-0 snap-center">
            <Image src={img.url} alt={i === 0 ? name : `${name}, foto ${i + 1}`} fill sizes="100vw" className="object-contain" />
          </div>
        ))}
      </div>

      <button
        ref={closeRef}
        type="button"
        onClick={() => onClose(index)}
        aria-label="Fechar foto"
        className="absolute right-3 top-[max(0.75rem,env(safe-area-inset-top))] grid size-12 place-items-center rounded-full bg-background/80 text-text backdrop-blur-sm transition hover:text-primary"
      >
        <CloseIcon className="size-6" />
      </button>

      {images.length > 1 && (
        <>
          <span className="absolute left-4 top-[max(1.4rem,calc(env(safe-area-inset-top)+0.6rem))] rounded-full bg-background/80 px-3 py-1 text-xs font-bold tabular-nums text-text backdrop-blur-sm">
            {index + 1} / {images.length}
          </span>
          <button type="button" onClick={() => go(index - 1)} aria-label="Foto anterior" className="absolute left-3 top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-background/80 text-text backdrop-blur-sm transition hover:text-primary md:grid">
            <ChevronLeftIcon className="size-6" />
          </button>
          <button type="button" onClick={() => go(index + 1)} aria-label="Próxima foto" className="absolute right-3 top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-background/80 text-text backdrop-blur-sm transition hover:text-primary md:grid">
            <ChevronRightIcon className="size-6" />
          </button>
        </>
      )}
    </div>,
    document.body,
  );
}
