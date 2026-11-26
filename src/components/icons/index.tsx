import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;

/** Marca da loja: estrela riscada a mão com um traço embaixo. Troque aqui para mudar o símbolo em todo o site. */
export function MarkIcon(props: P) {
  return (
    <svg viewBox="0 0 64 58" fill="none" aria-hidden {...props}>
      <g stroke="currentColor" strokeWidth={5} strokeLinejoin="round" strokeLinecap="round">
        <path d="M32 5 L38.5 20.5 L55 21.5 L42 32 L46.5 48 L32 39 L17.5 48 L22 32 L9 21.5 L25.5 20.5 Z" />
        <path d="M8 54 C22 51 42 51 56 54" />
      </g>
    </svg>
  );
}

export function WhatsAppIcon(props: P) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M19.05 4.91A9.82 9.82 0 0 0 12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.91-7.01Zm-7.01 15.24h-.01a8.23 8.23 0 0 1-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.23 8.25-8.23a8.2 8.2 0 0 1 5.83 2.42 8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.23 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48a.92.92 0 0 0-.66.31c-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.29Z" />
    </svg>
  );
}

export function InstagramIcon(props: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

const line = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export const SearchIcon = (p: P) => (<svg viewBox="0 0 24 24" aria-hidden {...line} {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>);
export const MenuIcon = (p: P) => (<svg viewBox="0 0 24 24" aria-hidden {...line} {...p}><path d="M4 7h16M4 12h16M4 17h10" /></svg>);
export const CloseIcon = (p: P) => (<svg viewBox="0 0 24 24" aria-hidden {...line} {...p}><path d="M6 6l12 12M18 6 6 18" /></svg>);
export const ArrowRightIcon = (p: P) => (<svg viewBox="0 0 24 24" aria-hidden {...line} {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>);
export const ChevronLeftIcon = (p: P) => (<svg viewBox="0 0 24 24" aria-hidden {...line} {...p}><path d="m15 6-6 6 6 6" /></svg>);
export const ChevronRightIcon = (p: P) => (<svg viewBox="0 0 24 24" aria-hidden {...line} {...p}><path d="m9 6 6 6-6 6" /></svg>);
export const FilterIcon = (p: P) => (<svg viewBox="0 0 24 24" aria-hidden {...line} {...p}><path d="M4 6h16M7 12h10M10 18h4" /></svg>);
export const PlusIcon = (p: P) => (<svg viewBox="0 0 24 24" aria-hidden {...line} {...p}><path d="M12 5v14M5 12h14" /></svg>);
export const TrashIcon = (p: P) => (<svg viewBox="0 0 24 24" aria-hidden {...line} {...p}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>);
export const CopyIcon = (p: P) => (<svg viewBox="0 0 24 24" aria-hidden {...line} {...p}><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h8" /></svg>);
export const EditIcon = (p: P) => (<svg viewBox="0 0 24 24" aria-hidden {...line} {...p}><path d="M4 20h4L19 9l-4-4L4 16v4Z" /></svg>);
export const EyeIcon = (p: P) => (<svg viewBox="0 0 24 24" aria-hidden {...line} {...p}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></svg>);
export const EyeOffIcon = (p: P) => (<svg viewBox="0 0 24 24" aria-hidden {...line} {...p}><path d="M3 3l18 18M10.6 5.1A10.7 10.7 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7c1.8 0 3.4-.5 4.7-1.3M9.9 9.9a3 3 0 0 0 4.2 4.2" /></svg>);
export const GripIcon = (p: P) => (<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}><circle cx="9" cy="6" r="1.6" /><circle cx="15" cy="6" r="1.6" /><circle cx="9" cy="12" r="1.6" /><circle cx="15" cy="12" r="1.6" /><circle cx="9" cy="18" r="1.6" /><circle cx="15" cy="18" r="1.6" /></svg>);
export const UploadIcon = (p: P) => (<svg viewBox="0 0 24 24" aria-hidden {...line} {...p}><path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" /></svg>);
export const ChartIcon = (p: P) => (<svg viewBox="0 0 24 24" aria-hidden {...line} {...p}><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></svg>);
export const BoxIcon = (p: P) => (<svg viewBox="0 0 24 24" aria-hidden {...line} {...p}><path d="M3 7l9-4 9 4-9 4-9-4ZM3 7v10l9 4 9-4V7M12 11v10" /></svg>);
export const TagIcon = (p: P) => (<svg viewBox="0 0 24 24" aria-hidden {...line} {...p}><path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9-9-9Z" /><circle cx="8" cy="8" r="1.5" /></svg>);
export const SettingsIcon = (p: P) => (<svg viewBox="0 0 24 24" aria-hidden {...line} {...p}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" /></svg>);
export const LogoutIcon = (p: P) => (<svg viewBox="0 0 24 24" aria-hidden {...line} {...p}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" /></svg>);
export const ExternalIcon = (p: P) => (<svg viewBox="0 0 24 24" aria-hidden {...line} {...p}><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></svg>);
export const LockIcon = (p: P) => (<svg viewBox="0 0 24 24" aria-hidden {...line} {...p}><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>);
export const BagIcon = (p: P) => (<svg viewBox="0 0 24 24" aria-hidden {...line} {...p}><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 10V6a3 3 0 0 1 6 0v4" /></svg>);
export const MinusIcon = (p: P) => (<svg viewBox="0 0 24 24" aria-hidden {...line} {...p}><path d="M5 12h14" /></svg>);
