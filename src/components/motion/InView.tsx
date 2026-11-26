"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";

/** Marca data-inview="true" quando visível: as animações CSS dos ícones só rodam nesse momento. */
export function InView({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} data-inview={inView} className={className}>
      {children}
    </div>
  );
}
