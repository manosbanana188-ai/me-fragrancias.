import { Marquee } from "@/components/motion/Marquee";

export function AnnouncementBar({ text }: { text: string | null }) {
  const items = (text ?? "").split("|").map((t) => t.trim()).filter(Boolean);
  if (!items.length) return null;
  return (
    <div className="relative z-50 bg-primary text-on-primary">
      <Marquee
        label={items.join(". ")}
        duration={Math.max(18, items.join("").length * 0.35)}
        items={items}
        itemClassName="py-2 text-xs font-extrabold uppercase tracking-[0.22em] sm:text-xs"
        separator={<span className="mx-6 inline-block size-1.5 rotate-45 bg-on-primary" />}
      />
    </div>
  );
}
