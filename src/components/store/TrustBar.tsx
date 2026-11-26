import { InView } from "@/components/motion/InView";

const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const QualityIcon = () => (
  <svg viewBox="0 0 48 48" className="size-11" aria-hidden>
    <g className="anim-badge" {...stroke}>
      <path d="M24 4l4.2 3.2 5.2-.6 2.1 4.8 4.8 2.1-.6 5.2L43 24l-3.2 4.2.6 5.2-4.8 2.1-2.1 4.8-5.2-.6L24 43l-4.2-3.2-5.2.6-2.1-4.8-4.8-2.1.6-5.2L5 24l3.2-4.2-.6-5.2 4.8-2.1 2.1-4.8 5.2.6Z" />
    </g>
    <path className="anim-check" d="M17 24.5l5 5 9.5-10" {...stroke} strokeWidth={2.6} />
  </svg>
);

const BottleIcon = () => (
  <svg viewBox="0 0 48 48" className="size-11" aria-hidden>
    <g className="anim-shirt" {...stroke}>
      <path d="M18 5h12v8H18zM20 13v5h8v-5M13 18h22l5 6v16H8V24z" />
    </g>
  </svg>
);

const LockIcon = () => (
  <svg viewBox="0 0 48 48" className="size-11" aria-hidden>
    <path className="anim-lock" d="M16 21v-6a8 8 0 0 1 16 0v6" {...stroke} />
    <rect x="11" y="21" width="26" height="20" rx="3" {...stroke} />
    <path d="M24 29v5" {...stroke} strokeWidth={2.4} />
  </svg>
);

const TruckIcon = () => (
  <svg viewBox="0 0 56 48" className="h-11 w-[3.2rem]" aria-hidden>
    <g {...stroke}>
      <path className="anim-speed" d="M2 18h8" />
      <path className="anim-speed" d="M0 24h9" />
      <path className="anim-speed" d="M3 30h7" />
    </g>
    <g className="anim-truck">
      <path d="M13 13h22v20H13zM35 20h8l6 7v6H35z" {...stroke} />
      <circle className="anim-wheel" cx="20" cy="35" r="4" {...stroke} strokeDasharray="5 2.5" />
      <circle className="anim-wheel" cx="42" cy="35" r="4" {...stroke} strokeDasharray="5 2.5" />
    </g>
  </svg>
);

const ITEMS = [
  { icon: QualityIcon, title: "Perfumaria árabe", text: "Oud, âmbar e especiarias" },
  { icon: BottleIcon, title: "Fragrâncias importadas", text: "Femininas, masculinas e unissex" },
  { icon: LockIcon, title: "Atendimento direto", text: "Você fala direto com a loja" },
  { icon: TruckIcon, title: "Entrega sob consulta", text: "Confirme prazo e valor com a loja" },
];

export function TrustBar() {
  return (
    <InView className="border-y border-border/60 bg-[#181818]">
      <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-px bg-border/40 lg:grid-cols-4">
        {ITEMS.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex items-center gap-3 bg-[#181818] px-4 py-5 sm:gap-4 sm:px-6 sm:py-6">
            <span className="shrink-0 text-primary">
              <Icon />
            </span>
            <span>
              <span className="block text-[13px] font-bold uppercase leading-tight tracking-[0.06em] text-text sm:text-sm">{title}</span>
              <span className="mt-0.5 block text-xs text-subtle">{text}</span>
            </span>
          </li>
        ))}
      </ul>
    </InView>
  );
}
