"use client";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon, InstagramIcon } from "@/components/icons";
import { ChalkStar } from "@/components/motion/ChalkStar";
import { Marquee } from "@/components/motion/Marquee";

/** "Reduzir movimento" do sistema, sem biblioteca. */
function useReducedMotion() {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

/**
 * Só monta a estrela a giz depois que a página abriu (load + navegador livre) ou na primeira interação:
 * os filtros de textura do giz são pesados e atrasariam a primeira pintura no celular.
 */
function useAfterLoad() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let done = false;
    const go = () => {
      if (done) return;
      done = true;
      setReady(true);
    };
    const events = ["pointerdown", "touchstart", "scroll", "keydown"] as const;
    events.forEach((e) => window.addEventListener(e, go, { once: true, passive: true }));
    const idle = () => ("requestIdleCallback" in window ? window.requestIdleCallback(go, { timeout: 1500 }) : setTimeout(go, 600));
    if (document.readyState === "complete") idle();
    else window.addEventListener("load", idle, { once: true });
    return () => events.forEach((e) => window.removeEventListener(e, go));
  }, []);
  return ready;
}

type Props = { blackFriday: boolean; whatsappHref: string; slogan: string | null; storeName: string };

const AUTOPLAY_MS = 7000;

export function HeroCarousel({ blackFriday, whatsappHref, slogan, storeName }: Props) {
  const reduce = useReducedMotion();
  const slides: { key: string; label: string; node: (active: boolean) => ReactNode }[] = [
    ...(blackFriday ? [{ key: "bf", label: "Black Friday", node: (a: boolean) => <BlackFridaySlide active={a} whatsappHref={whatsappHref} storeName={storeName} /> }] : []),
    { key: "marca", label: storeName, node: (a: boolean) => <BrandSlide active={a} slogan={slogan} whatsappHref={whatsappHref} /> },
    { key: "envio", label: "Como comprar", node: (a: boolean) => <ShippingSlide active={a} /> },
  ];
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = slides.length;
  const go = useCallback((i: number) => setIndex(((i % count) + count) % count), [count]);

  useEffect(() => {
    if (paused || reduce || count < 2) return;
    const t = setTimeout(() => go(index + 1), AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [index, paused, reduce, count, go]);

  // arraste no celular
  const startX = useRef<number | null>(null);

  return (
    <section
      aria-roledescription="carrossel"
      aria-label="Destaques da loja"
      className="relative overflow-hidden border-b border-border/60 bg-[#2a2a28] bg-[url(/textures/concrete.jpg)] bg-cover bg-center"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onPointerDown={(e) => (startX.current = e.clientX)}
      onPointerUp={(e) => {
        if (startX.current == null) return;
        const dx = e.clientX - startX.current;
        startX.current = null;
        if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1));
      }}
    >
      {/* vinheta: escurece as bordas para o cimento fundir com o resto da página */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,transparent_45%,rgba(28,28,28,.75)_100%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-[#1c1c1c]/80" />
      <div className="relative aspect-[7/10] w-full sm:aspect-auto sm:h-[clamp(520px,72svh,620px)] xl:aspect-[5/2] xl:h-auto xl:max-h-[720px]">
        {slides.map((s, i) => (
          <div
            key={s.key}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} de ${count}: ${s.label}`}
            aria-hidden={i !== index}
            inert={i !== index}
            className={`absolute inset-0 transition-opacity duration-700 ease-out ${i === index ? "z-10 opacity-100" : "z-0 opacity-0"}`}
          >
            {s.node(i === index)}
          </div>
        ))}
      </div>

      {count > 1 && (
        <>
          <button type="button" onClick={() => go(index - 1)} aria-label="Banner anterior" className="absolute left-3 top-1/2 z-20 hidden size-11 -translate-y-1/2 place-items-center rounded-full border border-border/70 bg-background/70 text-text backdrop-blur transition hover:border-primary hover:text-primary md:grid">
            <ChevronLeftIcon className="size-5" />
          </button>
          <button type="button" onClick={() => go(index + 1)} aria-label="Próximo banner" className="absolute right-3 top-1/2 z-20 hidden size-11 -translate-y-1/2 place-items-center rounded-full border border-border/70 bg-background/70 text-text backdrop-blur transition hover:border-primary hover:text-primary md:grid">
            <ChevronRightIcon className="size-5" />
          </button>
          <div className="absolute inset-x-0 bottom-4 z-20 flex justify-center gap-2">
            {slides.map((s, i) => (
              <button
                key={s.key}
                type="button"
                onClick={() => go(i)}
                aria-label={`Ir para o banner ${i + 1}: ${s.label}`}
                aria-current={i === index}
                className="relative h-1.5 w-10 overflow-hidden rounded-full bg-text/25"
              >
                {i === index && (
                  <span
                    key={`${index}-${paused}`}
                    className={`absolute inset-y-0 left-0 bg-primary ${reduce || paused ? "w-full" : "progress-fill"}`}
                    style={reduce || paused ? undefined : { animationDuration: `${AUTOPLAY_MS}ms` }}
                  />
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

/* ---------- slides ---------- */

function Letters({ text, active, delay = 0, className = "" }: { text: string; active: boolean; delay?: number; className?: string }) {
  return (
    <span className={`inline-flex ${className}`}>
      <span className="sr-only">{text}</span>
      {text.split("").map((ch, i) => (
        <span
          key={`${active ? "a" : "i"}-${i}`}
          aria-hidden
          className={active ? "letter-in" : "inline-block"}
          style={active ? { animationDelay: `${delay + i * 0.045}s` } : undefined}
        >
          {ch === " " ? "\u00a0" : ch}
        </span>
      ))}
    </span>
  );
}

function BlackFridaySlide({ active, whatsappHref, storeName }: { active: boolean; whatsappHref: string; storeName: string }) {
  const starReady = useAfterLoad();
  return (
    <div className="relative h-full overflow-hidden bg-[radial-gradient(ellipse_at_70%_45%,rgba(235,196,4,.18)_0%,rgba(28,28,28,.55)_62%)]">
      {/* fitas cruzadas */}
      <div className="pointer-events-none absolute -left-10 -right-10 bottom-7 rotate-[-4deg] sm:bottom-11 bg-primary py-2 text-on-primary shadow-[0_8px_30px_-10px_rgba(0,0,0,.8)] sm:bottom-20">
        <Marquee duration={22} items={["BLACK FRIDAY", storeName.toUpperCase(), "OFERTAS POR TEMPO LIMITADO", "CONSULTE A ENTREGA"]} itemClassName="display text-lg tracking-wider sm:text-xl" separator={<span className="mx-5 text-xs">●</span>} />
      </div>
      <div className="pointer-events-none absolute -left-10 -right-10 bottom-32 hidden rotate-[3deg] bg-on-primary py-1.5 text-primary opacity-90 sm:block">
        <Marquee reverse duration={30} items={[storeName.toUpperCase(), "OFERTAS DA SEMANA", "BLACK FRIDAY"]} itemClassName="display text-base tracking-wider" separator={<span className="mx-5 text-xs">●</span>} />
      </div>

      <div className="relative mx-auto grid h-full max-w-7xl grid-rows-[auto_1fr] items-center gap-0 px-4 pb-20 pt-2 sm:gap-1 sm:pb-28 sm:pt-4 sm:px-6 md:grid-cols-[1.1fr_1fr] md:grid-rows-1 md:pb-28 md:pt-0">
        <div className="order-2 md:order-1">
          <p className="eyebrow mb-3 text-primary sm:mb-4">Ofertas por tempo limitado</p>
          <h2 className="display text-[clamp(3.2rem,14vw,9rem)] leading-[0.85]">
            <Letters text="BLACK" active={active} className="text-transparent [-webkit-text-stroke:2px_#F2F2F2]" />
            <br />
            <Letters text="FRIDAY" active={active} delay={0.22} className="text-primary" />
          </h2>
          <p className="mt-3 font-brush text-xl text-text sm:mt-4 sm:text-2xl">na {storeName}</p>
          <div className="mt-5 flex gap-2 sm:mt-6 sm:gap-3">
            <Link href="/produtos" className="btn btn-primary max-sm:min-h-11 max-sm:px-4 max-sm:text-xs">
              Ver ofertas <ArrowRightIcon className="size-4" />
            </Link>
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="btn btn-ghost bg-background/40 backdrop-blur max-sm:min-h-11 max-sm:px-4 max-sm:text-xs">
              <InstagramIcon className="size-5" /> <span className="sm:hidden">Contato</span><span className="max-sm:hidden">Fale com a loja</span>
            </a>
          </div>
        </div>
        <div className="order-1 mx-auto aspect-square w-[min(34vw,130px)] sm:w-[min(44vw,170px)] md:order-2 md:w-full md:max-w-[460px]">
          {starReady && <ChalkStar key={active ? "on" : "off"} className="size-full" />}
        </div>
      </div>
    </div>
  );
}

/** Banner de envio feito em código (sem imagem): troque os textos aqui para a loja do seu cliente. */
function ShippingSlide({ active }: { active: boolean }) {
  const perks = ["Escolha os perfumes e monte a sacola", "Confirme o estoque com a loja", "Consulte o frete e as formas de pagamento"];
  return (
    <div className="relative h-full overflow-hidden" data-active={active}>
      <div className="tape-stripes pointer-events-none absolute -right-16 top-10 h-8 w-80 rotate-[28deg] opacity-70" />
      <div className="tape-stripes pointer-events-none absolute -left-20 bottom-24 h-6 w-72 -rotate-12 opacity-50" />
      <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-center px-4 pb-14 sm:px-6">
        <div className="slide-in-left max-w-3xl">
          <p className="eyebrow eyebrow-underline left mb-4 sm:mb-6">Atendimento</p>
          <h2 className="display text-[clamp(2.8rem,11vw,7rem)] leading-[0.9]">
            Como
            <br />
            <span className="brush-mark text-on-primary">comprar</span>
          </h2>
          <ul className="mt-6 space-y-2 sm:mt-8">
            {perks.map((p) => (
              <li key={p} className="flex items-center gap-3 text-[15px] text-muted sm:text-lg">
                <span className="inline-block size-2 rotate-45 bg-primary" /> {p}
              </li>
            ))}
          </ul>
          <Link href="/produtos" className="btn btn-primary mt-7 max-sm:min-h-11 max-sm:px-4 max-sm:text-xs">
            Explorar perfumes <ArrowRightIcon className="size-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

function BrandSlide({ active, slogan, whatsappHref }: { active: boolean; slogan: string | null; whatsappHref: string }) {
  return (
    <div className="relative h-full overflow-hidden" data-active={active}>
      <div className="relative mx-auto grid h-full max-w-7xl content-center items-center gap-2 px-4 pb-12 sm:gap-4 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:content-normal lg:gap-10">
        <div className="slide-in-left order-2 lg:order-1">
          <p className="eyebrow eyebrow-underline left mb-3 sm:mb-5">{slogan ?? "Perfumes árabes e importados"}</p>
          <h2 className="display text-[clamp(2.6rem,11vw,6rem)]">
            Encontre sua
            <br />
            <span className="brush-mark text-on-primary">fragrância</span>
          </h2>
          <p className="mt-3 hidden max-w-md text-[15px] leading-relaxed text-muted sm:mt-5 sm:block sm:text-lg">
            Perfumes árabes e importados para presentear e para usar em diferentes ocasiões.
          </p>
          <div className="mt-5 flex gap-2 sm:mt-7 sm:gap-3">
            <Link href="/produtos" className="btn btn-primary max-sm:min-h-11 max-sm:px-4 max-sm:text-xs">Ver coleção <ArrowRightIcon className="size-4" /></Link>
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="btn btn-ghost max-sm:min-h-11 max-sm:px-4 max-sm:text-xs"><InstagramIcon className="size-5" /> <span className="sm:hidden">Contato</span><span className="max-sm:hidden">Fale com a loja</span></a>
          </div>
        </div>
        <div className="slide-pop relative order-1 mx-auto w-full max-w-[170px] sm:max-w-[420px] lg:order-2 lg:max-w-[540px]">
          {/* luz de parede: o mesmo foco que existe no fundo do logo, para ele não parecer uma imagem colada */}
          <div className="pointer-events-none absolute -inset-[30%] bg-[radial-gradient(ellipse_at_50%_38%,rgba(92,92,88,.55)_0%,rgba(60,60,57,.25)_32%,transparent_62%)]" />
          <Image
            src="/perfumes/colecao.webp"
            alt="Frascos de perfume em tons de âmbar e vinho"
            width={680}
            height={507}
            sizes="(min-width: 1024px) 540px, 80vw"
            className="relative h-auto w-full rounded-[var(--radius-md)]"
          />
        </div>
      </div>
    </div>
  );
}
