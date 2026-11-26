"use client";
import { usePathname } from "next/navigation";
import { WhatsAppIcon } from "@/components/icons";
import { trackWhatsAppClick } from "@/lib/track";
import { genericMessage, waLink } from "@/lib/whatsapp";

export function FloatingWhatsApp({ number, storeName }: { number: string; storeName: string }) {
  const pathname = usePathname();
  if (pathname.startsWith("/produto/")) return null; // a página de produto tem o botão próprio

  return (
    <a
      href={waLink(number, genericMessage(storeName))}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackWhatsAppClick(null)}
      className="group fixed bottom-4 right-4 z-40 inline-flex h-14 items-center gap-2.5 rounded-full bg-primary pl-4 pr-5 font-bold text-on-primary shadow-[0_10px_30px_-8px_rgba(235,196,4,0.55)] transition hover:bg-primary-hover sm:bottom-6 sm:right-6"
      aria-label="Fale com a gente no WhatsApp"
    >
      <WhatsAppIcon className="size-7" />
      <span className="text-[13px] uppercase tracking-[0.12em]">Fale com a gente</span>
    </a>
  );
}
