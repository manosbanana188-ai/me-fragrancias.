import Link from "next/link";
import { InstagramIcon, WhatsAppIcon } from "@/components/icons";
import { instagramUrl } from "@/lib/format";
import type { Category, Settings } from "@/lib/types";
import { genericMessage, waLink } from "@/lib/whatsapp";
import { Logo } from "./Logo";
import { BrushDivider } from "./SectionTitle";

const formatPhone = (n: string) => {
  const d = n.replace(/\D/g, "").replace(/^55/, "");
  return d.length === 11 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : n;
};

export function Footer({ settings, categories }: { settings: Settings; categories: Category[] }) {
  const ig = settings.instagram?.replace(/^@/, "");
  return (
    <footer className="border-t border-border/60 bg-[#181818]">
      <BrushDivider className="-mt-1.5 opacity-90" />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          <Logo src={settings.logo_url} alt={settings.store_name} className="h-28" sizes="160px" />
          {settings.slogan && <p className="eyebrow eyebrow-underline left mt-4">{settings.slogan}</p>}
        </div>

        <div>
          <p className="label mb-4">Categorias</p>
          <ul className="grid grid-cols-2 gap-y-2 text-sm text-muted md:grid-cols-1">
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={`/categoria/${c.slug}`} className="hover:text-primary">{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="label mb-4">Fale com a gente</p>
          <ul className="space-y-3 text-sm">
            {settings.whatsapp_number && <li>
              <a
                href={waLink(settings.whatsapp_number, genericMessage(settings.store_name))}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 text-muted hover:text-primary"
              >
                <WhatsAppIcon className="size-5 text-primary" /> {formatPhone(settings.whatsapp_number)}
              </a>
            </li>}
            {ig && (
              <li>
                <a href={instagramUrl(ig)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-3 text-muted hover:text-primary">
                  <InstagramIcon className="size-5 text-primary" /> @{ig}
                </a>
              </li>
            )}
          </ul>
          <p className="mt-6 text-xs leading-relaxed text-subtle">
            Escolha a fragrância e o volume. Confirme pagamento e entrega com a loja.
          </p>
        </div>
      </div>
      <div className="border-t border-border/40 px-4 py-5 text-center text-xs uppercase tracking-[0.25em] text-subtle">
        © {new Date().getFullYear()} {settings.store_name}
      </div>
    </footer>
  );
}
