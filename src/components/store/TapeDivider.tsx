import { MarkIcon } from "@/components/icons";
import { Marquee } from "@/components/motion/Marquee";

/** Duas fitas cruzadas, como fita de obra na parede. */
export function TapeDivider({ items }: { items: string[] }) {
  return (
    <div className="relative my-16 h-28 overflow-hidden sm:my-24 sm:h-36" aria-hidden>
      <div className="absolute -left-10 -right-10 top-1/2 -translate-y-1/2 rotate-[3deg] bg-on-primary py-2.5 text-primary">
        <Marquee reverse duration={34} items={items} itemClassName="display text-xl tracking-wider sm:text-2xl" separator={<MarkIcon className="mx-6 w-5" />} />
      </div>
      <div className="absolute -left-10 -right-10 top-1/2 -translate-y-1/2 rotate-[-3deg] bg-primary py-2.5 text-on-primary shadow-[0_10px_30px_-10px_rgba(0,0,0,.9)]">
        <Marquee duration={26} items={items} itemClassName="display text-xl tracking-wider sm:text-2xl" separator={<span className="mx-6 text-sm">●</span>} />
      </div>
    </div>
  );
}
