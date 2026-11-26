import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoginForm } from "@/components/admin/LoginForm";
import { MarkIcon } from "@/components/icons";
import { ADMIN } from "@/lib/admin-path";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Entrar" };

export default async function LoginPage() {
  // já logado: vai pro painel; logado mas falta o código da 2FA: abre direto na etapa do código
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  let initialStep: "password" | "mfa" = "password";
  if (data?.claims) {
    const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (aal?.nextLevel === "aal2" && aal.currentLevel !== "aal2") initialStep = "mfa";
    else redirect(ADMIN);
  }

  return (
    <main className="grid flex-1 place-items-center px-4 py-16">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <MarkIcon className="mx-auto w-12 text-primary" />
          <h1 className="display mt-4 text-4xl">Painel da loja</h1>
          <p className="eyebrow mt-2">Acesso restrito</p>
        </div>
        <Suspense>
          <LoginForm initialStep={initialStep} />
        </Suspense>
      </div>
    </main>
  );
}
