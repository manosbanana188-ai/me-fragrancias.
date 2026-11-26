import Image from "next/image";
import Link from "next/link";

export function Logo({ src, alt, className = "", priority = false, sizes = "120px" }: { src?: string | null; alt: string; className?: string; priority?: boolean; sizes?: string }) {
  return (
    <Link href="/" aria-label={`${alt}, página inicial`} className={`block shrink-0 ${className}`}>
      <Image
        src={src || "/logo-wide.png"}
        alt={alt}
        width={680}
        height={507}
        priority={priority}
        sizes={sizes}
        className="h-full w-auto object-contain rounded-[var(--radius-sm)]"
      />
    </Link>
  );
}
