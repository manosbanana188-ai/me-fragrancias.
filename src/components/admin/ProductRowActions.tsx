"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type ComponentType, type SVGProps } from "react";
import { BagIcon, CopyIcon, MarkIcon, EditIcon, ExternalIcon, EyeIcon, EyeOffIcon, TrashIcon } from "@/components/icons";
import { deleteProduct, duplicateProduct, toggleProductFlag } from "@/lib/actions/products";

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

/** Botão com ícone + nome visível + dica (title) explicando o que acontece. */
function ActionButton({
  icon: Icon,
  label,
  hint,
  onClick,
  href,
  external,
  active,
  danger,
  disabled,
}: {
  icon: Icon;
  label: string;
  hint: string;
  onClick?: () => void;
  href?: string;
  external?: boolean;
  active?: boolean;
  danger?: boolean;
  disabled?: boolean;
}) {
  const cls = `flex min-h-11 min-w-[4.5rem] flex-col items-center justify-center gap-1 rounded-[var(--radius)] border px-2 py-1.5 text-xs font-semibold leading-none transition-colors disabled:opacity-40 ${
    active
      ? "border-primary bg-primary/10 text-primary"
      : danger
        ? "border-border text-muted hover:border-danger hover:text-danger"
        : "border-border text-muted hover:border-primary hover:text-primary"
  }`;
  const content = (
    <>
      <Icon className="size-[18px]" />
      {label}
    </>
  );
  if (href)
    return (
      <Link href={href} target={external ? "_blank" : undefined} className={cls} title={hint}>
        {content}
      </Link>
    );
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={cls} title={hint} aria-pressed={active}>
      {content}
    </button>
  );
}

export function ProductRowActions({
  id,
  slug,
  isActive,
  isFeatured,
  inCombo,
  comboLabel,
  hasPrice,
}: {
  id: string;
  slug: string;
  isActive: boolean;
  isFeatured: boolean;
  inCombo: boolean;
  comboLabel: string;
  hasPrice: boolean;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = (fn: () => Promise<{ ok: boolean; error?: string; id?: string }>, after?: (r: { id?: string }) => void) =>
    start(async () => {
      setError(null);
      const r = await fn();
      if (!r.ok) setError(r.error ?? "Erro");
      else {
        after?.(r);
        router.refresh();
      }
    });

  return (
    <div className="w-full sm:w-auto">
      <div className="flex flex-wrap items-stretch gap-1.5 sm:justify-end">
        <ActionButton
          icon={EditIcon}
          label="Editar"
          hint="Mudar nome, preço, fotos, cores e tamanhos"
          href={`/painel/produtos/${id}`}
        />
        <ActionButton
          icon={isActive ? EyeIcon : EyeOffIcon}
          label={isActive ? "Ocultar" : "Mostrar"}
          hint={isActive ? "Tirar o produto da loja (ele continua salvo aqui)" : "Colocar o produto à venda na loja"}
          onClick={() => run(() => toggleProductFlag(id, "is_active", !isActive))}
          disabled={pending || (!isActive && !hasPrice)}
        />
        <ActionButton
          icon={MarkIcon}
          label={isFeatured ? "Destaque" : "Destacar"}
          hint={isFeatured ? "Está nos Destaques da página inicial. Clique para tirar" : "Mostrar nos Destaques da página inicial, com a estrela"}
          onClick={() => run(() => toggleProductFlag(id, "is_featured", !isFeatured))}
          active={isFeatured}
          disabled={pending}
        />
        <ActionButton
          icon={BagIcon}
          label={inCombo ? "No combo" : "Combo"}
          hint={inCombo ? `Está no combo ${comboLabel}. Clique para tirar (ex.: peça de fio egípcio)` : `Colocar no combo ${comboLabel}`}
          onClick={() => run(() => toggleProductFlag(id, "in_combo", !inCombo))}
          active={inCombo}
          disabled={pending}
        />
        <ActionButton
          icon={CopyIcon}
          label="Duplicar"
          hint="Criar uma cópia para cadastrar um produto parecido mais rápido (a cópia começa oculta)"
          onClick={() => run(() => duplicateProduct(id), (r) => r.id && router.push(`/painel/produtos/${r.id}`))}
          disabled={pending}
        />
        {isActive && (
          <ActionButton icon={ExternalIcon} label="Ver" hint="Abrir a página do produto na loja, como o cliente vê" href={`/produto/${slug}`} external />
        )}
        <ActionButton icon={TrashIcon} label="Excluir" hint="Apagar o produto de vez" onClick={() => setConfirmDelete(true)} danger disabled={pending} />
      </div>

      {!isActive && !hasPrice && <p className="mt-2 text-xs text-muted sm:text-right">Defina o preço em Editar para poder mostrar na loja.</p>}
      {error && <p className="mt-2 text-xs text-danger sm:text-right">{error}</p>}

      {confirmDelete && (
        <div role="alertdialog" className="mt-2 flex flex-wrap items-center gap-2 rounded-[var(--radius)] border border-danger/50 bg-danger/10 p-2.5 text-sm sm:justify-end">
          <span className="text-danger">Apagar este produto e as fotos dele? Não dá para desfazer.</span>
          <button type="button" disabled={pending} onClick={() => run(() => deleteProduct(id))} className="h-9 rounded-[var(--radius)] bg-danger px-3 text-xs font-bold text-black">
            Sim, excluir
          </button>
          <button type="button" onClick={() => setConfirmDelete(false)} className="h-9 rounded-[var(--radius)] border border-border px-3 text-xs text-text">
            Cancelar
          </button>
        </div>
      )}
    </div>
  );
}
