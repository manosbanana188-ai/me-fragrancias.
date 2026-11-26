"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { ArrowRightIcon, CloseIcon, MarkIcon, InstagramIcon, MenuIcon, SearchIcon } from "@/components/icons";
import { instagramUrl } from "@/lib/format";
import type { Category } from "@/lib/types";
import { CartButton } from "./CartDrawer";
import { Logo } from "./Logo";

export function Header({
  categories,
  storeName,
  logoUrl,
  instagram,
}: {
  categories: Category[];
  storeName: string;
  logoUrl: string | null;
  instagram: string | null;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState("");
  const pathname = usePathname();
  const router = useRouter();
  const searchRef = useRef<HTMLInputElement>(null);
  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  // fecha menu e busca ao trocar de página (ajuste de estado durante o render, sem efeito)
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenuOpen(false);
    setSearchOpen(false);
  }

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (q.trim()) router.push(`/busca?q=${encodeURIComponent(q.trim())}`);
  };

  const isActive = (slug: string) => pathname === `/categoria/${slug}`;

  return (
    <>
    <header className="sticky top-0 z-40 border-b border-border/60 bg-[#272725] bg-[url(/textures/concrete.jpg)] bg-[length:900px] bg-center shadow-[0_8px_24px_-12px_rgba(0,0,0,.8)]">
      <div className="relative mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:h-[72px] sm:px-6">
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          className="-ml-2 grid size-11 place-items-center text-text lg:hidden"
          aria-label="Abrir menu"
        >
          <MenuIcon className="size-6" />
        </button>

        <Logo src={logoUrl} alt={storeName} priority className="h-14 sm:h-16 max-lg:absolute max-lg:left-1/2 max-lg:top-1/2 max-lg:-translate-x-1/2 max-lg:-translate-y-1/2" />

        <nav aria-label="Categorias" className="ml-6 hidden flex-1 items-center gap-1 lg:flex">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/categoria/${c.slug}`}
              className={`relative px-3 py-2 text-[13px] font-semibold uppercase tracking-[0.16em] transition-colors hover:text-primary ${
                isActive(c.slug) ? "text-primary" : "text-muted"
              }`}
            >
              {c.name}
              {isActive(c.slug) && <span className="absolute inset-x-3 -bottom-0.5 h-0.5 bg-primary" />}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <form onSubmit={submit} role="search" className="hidden items-center md:flex">
            <label className="relative">
              <span className="sr-only">Buscar produtos</span>
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Buscar"
                className="h-10 w-44 rounded-[var(--radius)] border border-border bg-surface pl-9 pr-3 text-sm text-text placeholder:text-subtle focus:border-primary focus:outline-none xl:w-56"
              />
            </label>
          </form>
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            className="grid size-11 place-items-center text-text hover:text-primary md:hidden"
            aria-label="Buscar"
            aria-expanded={searchOpen}
          >
            <SearchIcon className="size-6" />
          </button>
          {instagram && (
            <a
              href={instagramUrl(instagram)}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden size-11 place-items-center text-text transition-colors hover:text-primary sm:grid"
              aria-label={`Instagram @${instagram.replace(/^@/, "")}`}
            >
              <InstagramIcon className="size-6" />
            </a>
          )}
          <CartButton />
        </div>
      </div>

      {searchOpen && (
        <form onSubmit={submit} role="search" className="border-t border-border/60 px-4 py-3 md:hidden">
          <label className="relative block">
            <span className="sr-only">Buscar produtos</span>
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle" />
            <input
              ref={searchRef}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar perfume ou marca…"
              enterKeyHint="search"
              className="input pl-9"
            />
          </label>
        </form>
      )}

    </header>
    {/* o menu vai direto para o <body>: fica acima da faixa amarela e do botão do WhatsApp */}
    {isClient &&
      createPortal(
        <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} categories={categories} instagram={instagram} isActive={isActive} storeName={storeName} />,
        document.body,
      )}
    </>
  );
}

function MobileMenu({
  open,
  onClose,
  categories,
  instagram,
  isActive,
  storeName,
}: {
  open: boolean;
  onClose: () => void;
  categories: Category[];
  instagram: string | null;
  isActive: (slug: string) => boolean;
  storeName: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const item = (href: string, label: string, active: boolean, accent = false) => (
    <Link
      key={href}
      href={href}
      aria-current={active ? "page" : undefined}
      className={`group relative flex items-center justify-between rounded-[var(--radius)] px-4 py-3.5 transition-colors ${
        active ? "bg-primary/10" : "hover:bg-surface"
      }`}
    >
      {active && <span className="absolute inset-y-2 left-0 w-1 rounded-full bg-primary" />}
      <span className={`display text-[28px] leading-none ${active || accent ? "text-primary" : "text-text"}`}>{label}</span>
      <ArrowRightIcon className={`size-5 transition-transform group-hover:translate-x-1 ${active ? "text-primary" : "text-subtle"}`} />
    </Link>
  );

  return (
    <div className={`fixed inset-0 z-[80] lg:hidden ${open ? "" : "pointer-events-none"}`} aria-hidden={!open} inert={!open}>
      <div className={`absolute inset-0 bg-black/75 backdrop-blur-[2px] transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`} onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className={`absolute inset-y-0 left-0 flex w-[86%] max-w-[340px] flex-col border-r border-border bg-background bg-[url(/textures/concrete.jpg)] bg-cover pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)] shadow-[20px_0_60px_-20px_rgba(0,0,0,.9)] transition-transform duration-300 ease-out ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-border/60 px-4">
          <span className="flex items-center gap-2.5">
            <MarkIcon className="w-7 text-primary" />
            <span className="display text-2xl">{storeName}</span>
          </span>
          <button type="button" onClick={onClose} className="-mr-2 grid size-11 place-items-center rounded-full text-text transition-colors hover:text-primary" aria-label="Fechar menu">
            <CloseIcon className="size-6" />
          </button>
        </div>

        <nav aria-label="Categorias" className="flex-1 overflow-y-auto px-2 py-3">
          <p className="eyebrow px-4 pb-2">Categorias</p>
          {categories.map((c) => item(`/categoria/${c.slug}`, c.name, isActive(c.slug)))}
          <div className="mx-4 my-3 h-px bg-border/60" />
          {item("/produtos", "Ver tudo", false, true)}
        </nav>

        {instagram && (
          <a
            href={instagramUrl(instagram)}
            target="_blank"
            rel="noopener noreferrer"
            className="m-3 flex shrink-0 items-center gap-3 rounded-[var(--radius)] border border-border bg-background/60 px-4 py-3.5 text-sm text-muted transition-colors hover:border-primary hover:text-primary"
          >
            <InstagramIcon className="size-5 text-primary" />
            <span>
              <span className="block text-xs uppercase tracking-[0.2em] text-subtle">Siga no Instagram</span>@{instagram.replace(/^@/, "")}
            </span>
          </a>
        )}
      </div>
    </div>
  );
}
