import { AdminNav } from "@/components/admin/AdminNav";
import { MarkIcon } from "@/components/icons";
import { signOut } from "@/lib/actions/auth";
import { getSettings } from "@/lib/queries";
import { requireAdmin } from "@/lib/supabase/admin-guard";

export default async function PainelLayout({ children }: LayoutProps<"/painel">) {
  const { isAdmin, email } = await requireAdmin();

  if (!isAdmin) {
    return (
      <main className="grid flex-1 place-items-center px-4 text-center">
        <div className="max-w-sm">
          <MarkIcon className="mx-auto w-12 text-primary" />
          <h1 className="display mt-4 text-4xl">Sem permissão</h1>
          <p className="mt-3 text-sm text-muted">
            A conta <strong className="text-text">{email}</strong> não é administradora. Peça para liberar o acesso (veja o README).
          </p>
          <form action={signOut}>
            <button className="btn btn-ghost mt-6">Sair</button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <div className="flex flex-1 flex-col md:flex-row">
      <AdminNav email={email} storeName={(await getSettings()).store_name} />
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-10">{children}</main>
    </div>
  );
}
