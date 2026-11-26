import type { ReactNode } from "react";

/** Faixa rolante infinita (CSS puro). Duplica o conteúdo para o loop não ter emenda. */
export function Marquee({
  items,
  className = "",
  itemClassName = "",
  separator,
  duration = 28,
  reverse = false,
  label,
}: {
  items: ReactNode[];
  className?: string;
  itemClassName?: string;
  separator?: ReactNode;
  duration?: number;
  reverse?: boolean;
  label?: string;
}) {
  const row = (hidden: boolean) => (
    <div className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {Array.from({ length: 2 }).flatMap((_, r) =>
        items.map((item, i) => (
          <span key={`${r}-${i}`} className={`flex shrink-0 items-center ${itemClassName}`}>
            {item}
            {separator}
          </span>
        )),
      )}
    </div>
  );
  return (
    <div className={`marquee overflow-hidden ${reverse ? "marquee-reverse" : ""} ${className}`} role={label ? "marquee" : undefined} aria-label={label}>
      <div className="marquee-track" style={{ ["--marquee-duration" as string]: `${duration}s` }}>
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
