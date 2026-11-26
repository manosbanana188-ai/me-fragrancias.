import "server-only";
import { redirect } from "next/navigation";
import { ADMIN } from "@/lib/admin-path";
import { createClient } from "./server";

/**
 * Garante usuário logado, com a 2FA confirmada quando ativa, e diz se é admin.
 * Retorna o cliente autenticado.
 */
export async function requireAdmin() {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) redirect(`${ADMIN}/login`);

  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  const mfaEnabled = aal?.nextLevel === "aal2";
  if (mfaEnabled && aal?.currentLevel !== "aal2") redirect(`${ADMIN}/login`);

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", userId).maybeSingle();
  return {
    supabase,
    userId,
    email: (claimsData?.claims?.email as string | undefined) ?? "",
    isAdmin: profile?.role === "admin",
    mfaEnabled,
  };
}

/** Para server actions: lança erro se não for admin. */
export async function assertAdmin() {
  const ctx = await requireAdmin();
  if (!ctx.isAdmin) throw new Error("Sem permissão de administrador.");
  return ctx.supabase;
}
