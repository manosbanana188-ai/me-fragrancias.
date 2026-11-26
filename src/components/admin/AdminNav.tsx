"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BoxIcon, ChartIcon, CloseIcon, MarkIcon, ExternalIcon, LockIcon, LogoutIcon, MenuIcon, SettingsIcon, TagIcon } from "@/components/icons";
import { signOut } from "@/lib/actions/auth";

const LINKS = [
  { href: "/painel", label: "Métricas", hint: "Quantos pedidos chegaram pelo WhatsApp", icon: ChartIcon, exact: true },
  { href: "/painel/produtos", label: "Produtos", hint: "Cadastrar, editar, mostrar ou ocultar", icon: BoxIcon },
  { href: "/painel/categorias", label: "Categorias", hint: "Menus da loja e a ordem deles", icon: TagIcon },
  { href: "/painel/configuracoes", label: "Configurações", hint: "WhatsApp, Instagram, logo e Black Friday", icon: SettingsIcon },
  { href: "/painel/seguranca", label: "Segurança", hint: "Verificação em duas etapas", icon: LockIcon },
];

export function AdminNav({ email, storeName }: { email: string; storeName: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const active = (href: string, exact?: boolean) => (exact ? pathname === href : pathname.startsWith(href));
  const current = LINKS.find((l) => active(l.href, l.exact));

  // fecha o menu ao trocar de página (ajuste de estado no render, sem efeito)
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const nav = (
    <>
      <nav className="flex flex-col gap-1 px-3" aria-label="Painel">
        {LINKS.map(({ href, label, hint, icon: Icon, exact }) => {
          const on = active(href, exact);
          return (
            <Link
              key={href}
              href={href}
              title={hint}
              aria-current={on ? "page" : undefined}
              className={`flex items-start gap-3 rounded-[var(--radius)] px-3 py-3 text-[15px] font-medium transition-colors md:py-2.5 md:text-sm ${
                on ? "bg-primary text-on-primary" : "text-muted hover:bg-surface hover:text-text"
              }`}
            >
              <Icon className="mt-0.5 size-5 shrink-0 md:size-[18px]" />
              <span>
                {label}
                <span className={`block text-xs font-normal leading-snug md:text-xs ${on ? "text-on-primary/75" : "text-subtle"}`}>{hint}</span>
              </span>
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto space-y-1 border-t border-border p-3">
        <Link href="/" target="_blank" className="flex items-center gap-3 rounded-[var(--radius)] px-3 py-2.5 text-sm text-muted hover:bg-surface hover:text-text">
          <ExternalIcon className="size-[18px]" /> Ver a loja (abre em nova aba)
        </Link>
        <form action={signOut}>
          <button className="flex w-full items-center gap-3 rounded-[var(--radius)] px-3 py-2.5 text-sm text-muted hover:bg-surface hover:text-text">
            <LogoutIcon className="size-[18px]" /> Sair do painel
          </button>
        </form>
        <p className="truncate px-3 pt-2 text-xs text-subtle" title={email}>{email}</p>
      </div>
    </>
  );

  return (
    <>
      {/* celular: barra fixa com botão hambúrguer */}
      <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-border bg-background/95 px-2 backdrop-blur md:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="grid size-11 place-items-center rounded-[var(--radius)] text-text hover:text-primary"
          aria-label="Abrir menu do painel"
          aria-expanded={open}
          aria-controls="menu-painel"
        >
          <MenuIcon className="size-6" />
        </button>
        <Link href="/painel" className="flex items-center gap-2">
          <MarkIcon className="w-6 text-primary" />
          <span className="display text-xl">{storeName}</span>
        </Link>
        {current && <span className="ml-auto truncate pr-2 text-xs font-semibold uppercase tracking-[0.14em] text-subtle">{current.label}</span>}
      </header>

      {/* celular: menu lateral */}
      <div className={`fixed inset-0 z-50 md:hidden ${open ? "" : "pointer-events-none"}`} aria-hidden={!open} inert={!open}>
        <div className={`absolute inset-0 bg-black/70 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`} onClick={() => setOpen(false)} />
        <aside
          id="menu-painel"
          role="dialog"
          aria-modal="true"
          aria-label="Menu do painel"
          inert={!open}
          className={`absolute inset-y-0 left-0 flex w-[84%] max-w-xs flex-col border-r border-border bg-background pb-[env(safe-area-inset-bottom)] transition-transform duration-300 ease-out ${
            open ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex h-14 items-center justify-between px-4">
            <span className="flex items-center gap-2">
              <MarkIcon className="w-6 text-primary" />
              <span className="display text-xl">{storeName}</span>
            </span>
            <button type="button" onClick={() => setOpen(false)} className="-mr-2 grid size-11 place-items-center text-text hover:text-primary" aria-label="Fechar menu">
              <CloseIcon className="size-6" />
            </button>
          </div>
          <div className="flex flex-1 flex-col overflow-y-auto pt-2">{nav}</div>
        </aside>
      </div>

      {/* computador: barra lateral fixa */}
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-border bg-background md:flex">
        <Link href="/painel" className="flex items-center gap-2.5 px-5 py-6">
          <MarkIcon className="w-7 text-primary" />
          <span className="display text-2xl">{storeName}</span>
        </Link>
        {nav}
      </aside>
    </>
  );
}
