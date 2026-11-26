import { PageHeader } from "@/components/admin/PageHeader";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { requireAdmin } from "@/lib/supabase/admin-guard";
import type { Settings } from "@/lib/types";

export const metadata = { title: "Configurações" };

export default async function SettingsPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("settings").select("*").eq("id", 1).single();
  return (
    <>
      <PageHeader title="Configurações" subtitle="Dados que aparecem na loja e no link do WhatsApp." />
      <SettingsForm settings={data as Settings} />
    </>
  );
}
