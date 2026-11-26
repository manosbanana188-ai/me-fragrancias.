import { MfaSettings } from "@/components/admin/MfaSettings";
import { PageHeader } from "@/components/admin/PageHeader";
import { getSettings } from "@/lib/queries";
import { requireAdmin } from "@/lib/supabase/admin-guard";

export const metadata = { title: "Segurança" };

export default async function SecurityPage() {
  const { supabase } = await requireAdmin();
  const [{ data }, settings] = await Promise.all([supabase.auth.mfa.listFactors(), getSettings()]);
  const activeId = data?.totp?.find((f) => f.status === "verified")?.id ?? null;
  return (
    <>
      <PageHeader title="Segurança" subtitle="Proteja o acesso ao painel da loja." />
      <MfaSettings initialActiveId={activeId} issuer={settings.store_name} />
    </>
  );
}
