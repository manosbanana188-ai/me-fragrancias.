"use client";
import { useEffect, useId, useRef } from "react";

/*
 * Estrela riscada a giz amarelo (símbolo da marca no banner de Black Friday).
 * - O traço aparece de verdade (stroke-dashoffset em CSS) enquanto o giz percorre o mesmo caminho (SMIL).
 * - Textura: máscara com riscos secos e falhas (public/textures/chalk.webp) + bordas levemente tremidas.
 * - Volume: halo de pó em volta, sombra suave embaixo e brilho na borda de cima.
 * Monte com key diferente para recomeçar o desenho.
 */

const SEGMENTS = [
  { id: "contorno", d: "M32 4 L39.5 21 L58 22.5 L44 34.5 L49 52 L32 42 L15 52 L20 34.5 L6 22.5 L24.5 21 Z", dur: 2.6 },
  { id: "risco1", d: "M7 59 C22 55.5 42 55.5 57 59", dur: 0.6 },
  { id: "risco2", d: "M14 64 C26 61.8 38 61.8 50 64", dur: 0.45 },
];
const GAP = 0.12; // o giz "levanta" entre um traço e outro

const timeline = SEGMENTS.reduce<((typeof SEGMENTS)[number] & { start: number })[]>((acc, s) => {
  const prev = acc[acc.length - 1];
  acc.push({ ...s, start: prev ? prev.start + prev.dur + GAP : 0.25 });
  return acc;
}, []);
const END = timeline[timeline.length - 1].start + timeline[timeline.length - 1].dur;

type Layer = { key: string; stroke: string; width: number; opacity: number; dx?: number; dy?: number; mask?: "a" | "b"; filter?: "rough" | "dust" | "soft" };
const LAYERS: Layer[] = [
  { key: "po", stroke: "#EBC404", width: 9, opacity: 0.11, mask: "a", filter: "dust" }, // pó espalhado em volta
  { key: "sombra", stroke: "#000", width: 4.2, opacity: 0.42, dx: 0.45, dy: 0.7, filter: "soft" }, // relevo: sombra suave
  { key: "giz", stroke: "#F5CD1F", width: 4.4, opacity: 1, mask: "a", filter: "rough" }, // traço principal, fosco
  { key: "miolo", stroke: "#FBE170", width: 1.8, opacity: 0.5, mask: "b", filter: "rough" }, // centro com mais pó
  { key: "brilho", stroke: "#FFF6CC", width: 0.6, opacity: 0.22, dx: -0.6, dy: -0.75, mask: "b" }, // relevo: luz de leve
];

export function ChalkStar({ className = "" }: { className?: string }) {
  const uid = useId().replace(/[:«»]/g, "");
  const first = useRef<SVGAnimateMotionElement>(null);
  const id = (s: string) => `cc-${uid}-${s}`;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // mesmo atraso do traço em CSS (o primeiro segmento começa em timeline[0].start)
    first.current?.beginElementAt(timeline[0].start);
  }, []);

  return (
    <svg viewBox="-9 -8 82 80" className={className} role="img" aria-label="Estrela desenhada a giz amarelo">
      <defs>
        {timeline.map((s) => (
          <path key={s.id} id={id(s.id)} d={s.d} pathLength={1} />
        ))}

        {/* textura de giz em duas posições, para as camadas não falharem no mesmo lugar */}
        <pattern id={id("tex-a")} width="30" height="30" patternUnits="userSpaceOnUse">
          <image href="/textures/chalk.webp" width="30" height="30" preserveAspectRatio="none" />
        </pattern>
        <pattern id={id("tex-b")} width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="translate(7 11) rotate(12)">
          <image href="/textures/chalk.webp" width="24" height="24" preserveAspectRatio="none" />
        </pattern>
        <filter id={id("seco")} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feComponentTransfer>
            <feFuncR type="gamma" amplitude="1.15" exponent="2.6" offset="-0.08" />
            <feFuncG type="gamma" amplitude="1.15" exponent="2.6" offset="-0.08" />
            <feFuncB type="gamma" amplitude="1.15" exponent="2.6" offset="-0.08" />
          </feComponentTransfer>
        </filter>
        <mask id={id("mask-a")} maskUnits="userSpaceOnUse" x="-12" y="-12" width="90" height="90">
          <rect x="-12" y="-12" width="90" height="90" fill={`url(#${id("tex-a")})`} filter={`url(#${id("seco")})`} />
        </mask>
        <mask id={id("mask-b")} maskUnits="userSpaceOnUse" x="-12" y="-12" width="90" height="90">
          <rect x="-12" y="-12" width="90" height="90" fill={`url(#${id("tex-b")})`} filter={`url(#${id("seco")})`} />
        </mask>

        <filter id={id("rough")} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.42" numOctaves="2" seed="11" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="1.3" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id={id("dust")} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.5" />
        </filter>
        <filter id={id("soft")} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="0.75" />
        </filter>

        {/* giz: cilindro amarelo com sombreado */}
        <linearGradient id={id("stick")} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#A88600" />
          <stop offset="0.35" stopColor="#FFE45C" />
          <stop offset="0.6" stopColor="#F2C512" />
          <stop offset="1" stopColor="#9C7C00" />
        </linearGradient>
      </defs>

      {/* pó esfregado por dentro da estrela, aparece no fim */}
      <path
        d={SEGMENTS[0].d}
        fill="#EBC404"
        fillOpacity="0.09"
        mask={`url(#${id("mask-b")})`}
        className="chalk-fade"
        style={{ animationDelay: `${END - 0.4}s` }}
      />

      {LAYERS.map((l) => (
        <g
          key={l.key}
          fill="none"
          stroke={l.stroke}
          strokeOpacity={l.opacity}
          strokeWidth={l.width}
          strokeLinecap="round"
          strokeLinejoin="round"
          transform={l.dx ? `translate(${l.dx} ${l.dy})` : undefined}
          mask={l.mask ? `url(#${id(`mask-${l.mask}`)})` : undefined}
          filter={l.filter ? `url(#${id(l.filter)})` : undefined}
        >
          {timeline.map((s) => (
            <use key={s.id} href={`#${id(s.id)}`} className="chalk-draw" style={{ animationDuration: `${s.dur}s`, animationDelay: `${s.start}s` }} />
          ))}
        </g>
      ))}

      {/* o pedaço de giz percorrendo o traço */}
      <g className="chalk-stick" style={{ ["--chalk-end" as string]: `${END}s` }}>
        <g className="chalk-stick-body">
          <ellipse cx="2.4" cy="2.2" rx="3.4" ry="1.3" fill="#000" opacity="0.45" filter={`url(#${id("soft")})`} />
          <g transform="rotate(-34)">
            <rect x="-2.3" y="-15.5" width="4.6" height="15.8" rx="2.1" fill={`url(#${id("stick")})`} />
            <ellipse cx="0" cy="-15.2" rx="2.3" ry="0.9" fill="#FFF0A0" />
            <ellipse cx="0" cy="0" rx="2.15" ry="1.05" fill="#FFF6C8" />
            <rect x="-1.1" y="-14" width="0.9" height="12.5" rx="0.45" fill="#FFF6C8" opacity="0.5" />
          </g>
          {/* pozinho caindo da ponta */}
          {[0, 1, 2, 3].map((i) => (
            <circle key={i} className="chalk-dust" cx={0.4 * i - 0.6} cy="0.6" r={0.35 + (i % 2) * 0.15} fill="#F7D84A" style={{ animationDelay: `${i * 0.18}s` }} />
          ))}
        </g>
        {timeline.map((s, i) => (
          <animateMotion
            key={s.id}
            ref={i === 0 ? first : undefined}
            id={id(`m${i}`)}
            dur={`${s.dur}s`}
            begin={i === 0 ? "indefinite" : `${id(`m${i - 1}`)}.end+${GAP}s`}
            fill="freeze"
            calcMode="spline"
            keyTimes="0;1"
            keySplines="0.45 0 0.55 1"
          >
            <mpath href={`#${id(s.id)}`} />
          </animateMotion>
        ))}
      </g>
    </svg>
  );
}
