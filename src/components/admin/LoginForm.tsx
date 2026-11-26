"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import { ADMIN } from "@/lib/admin-path";
import { createClient, setRememberPreference } from "@/lib/supabase/client";
import { TURNSTILE_SITE_KEY, Turnstile, type TurnstileHandle } from "./Turnstile";

const GENERIC_ERROR = "E-mail ou senha incorretos.";

export function LoginForm({ initialStep = "password" }: { initialStep?: "password" | "mfa" }) {
  const router = useRouter();
  const params = useSearchParams();
  const [step, setStep] = useState(initialStep);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [captcha, setCaptcha] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const turnstile = useRef<TurnstileHandle>(null);
  const onToken = useCallback((t: string | null) => setCaptcha(t), []);

  const goToPanel = () => {
    const next = params.get("next");
    router.replace(next?.startsWith(ADMIN) ? next : ADMIN);
    router.refresh();
  };

  const submitPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (TURNSTILE_SITE_KEY && !captcha) return setError("Aguarde a verificação de segurança terminar.");
    setLoading(true);
    setError(null);
    setRememberPreference(true); // sessão fica guardada por 90 dias
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
      options: captcha ? { captchaToken: captcha } : undefined,
    });
    turnstile.current?.reset(); // o token do captcha só vale uma vez
    if (error) {
      setError(/captcha/i.test(error.message) ? "A verificação de segurança falhou. Tente de novo." : /rate|many/i.test(error.message) ? "Muitas tentativas. Espere alguns minutos e tente de novo." : GENERIC_ERROR);
      setLoading(false);
      return;
    }
    const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (aal?.nextLevel === "aal2" && aal.currentLevel !== "aal2") {
      setStep("mfa");
      setLoading(false);
      return;
    }
    goToPanel();
  };

  const submitCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const supabase = createClient();
    const { data: factors } = await supabase.auth.mfa.listFactors();
    const factor = factors?.totp?.find((f: { id: string; status: string }) => f.status === "verified");
    if (!factor) {
      setError("Nenhum app autenticador encontrado nesta conta.");
      setLoading(false);
      return;
    }
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: factor.id, code: code.replace(/\D/g, "") });
    if (error) {
      setError("Código inválido ou expirado. Confira o app e tente de novo.");
      setCode("");
      setLoading(false);
      return;
    }
    goToPanel();
  };

  const cancelMfa = async () => {
    await createClient().auth.signOut();
    setStep("password");
    setCode("");
    setError(null);
    router.refresh();
  };

  if (step === "mfa") {
    return (
      <form onSubmit={submitCode} className="space-y-4 rounded-[var(--radius-md)] border border-border bg-surface p-6">
        <div>
          <p className="font-semibold">Verificação em duas etapas</p>
          <p className="mt-1 text-sm text-muted">Abra o app autenticador no celular e digite o código de 6 números da loja.</p>
        </div>
        <div>
          <label htmlFor="code" className="label">Código</label>
          <input
            id="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            maxLength={6}
            required
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            className="input text-center text-2xl tracking-[0.5em]"
            placeholder="000000"
          />
        </div>
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        <button disabled={loading || code.length !== 6} className="btn btn-primary w-full">{loading ? "Verificando..." : "Confirmar"}</button>
        <button type="button" onClick={cancelMfa} className="w-full text-center text-xs text-muted hover:text-primary">
          Voltar e entrar com outra conta
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={submitPassword} className="space-y-4 rounded-[var(--radius-md)] border border-border bg-surface p-6">
      <div>
        <label htmlFor="email" className="label">E-mail</label>
        <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input" />
      </div>
      <div>
        <label htmlFor="password" className="label">Senha</label>
        <input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="input" />
      </div>
      <Turnstile ref={turnstile} onToken={onToken} />
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <button disabled={loading} className="btn btn-primary w-full">{loading ? "Entrando..." : "Entrar"}</button>
    </form>
  );
}
