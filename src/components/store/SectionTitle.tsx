import type { ReactNode } from "react";

export function SectionTitle({
  eyebrow,
  children,
  action,
  brush = false,
}: {
  eyebrow?: string;
  children: ReactNode;
  action?: ReactNode;
  brush?: boolean;
}) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4 sm:mb-8">
      <div>
        {eyebrow && <p className="eyebrow eyebrow-underline left mb-3">{eyebrow}</p>}
        <h2 className={brush ? "font-brush text-3xl text-text sm:text-4xl" : "display text-4xl sm:text-5xl"}>{children}</h2>
      </div>
      {action}
    </div>
  );
}

export function BrushDivider({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 24" preserveAspectRatio="none" aria-hidden className={`h-3 w-full text-primary ${className}`}>
      <path
        d="M2 14 C80 6 150 9 230 8 S380 4 470 9 S560 12 598 8 L596 16 C520 20 450 17 380 19 S220 22 140 19 S40 20 4 20 Z"
        fill="currentColor"
      />
    </svg>
  );
}
