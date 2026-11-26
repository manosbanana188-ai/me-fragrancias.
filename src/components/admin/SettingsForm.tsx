"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { UploadIcon } from "@/components/icons";
import { saveSettings } from "@/lib/actions/settings";
import type { Settings } from "@/lib/types";
import { uploadImage } from "@/lib/upload";

export function SettingsForm({ settings }: { settings: Settings }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [form, setForm] = useState({
    store_name: settings.store_name,
    slogan: settings.slogan ?? "",
    whatsapp_number: settings.whatsapp_number,
    instagram: settings.instagram ?? "",
    logo_url: settings.logo_url ?? "",
    announcement: settings.announcement ?? "",
    black_friday: settings.black_friday,
    combo_enabled: settings.combo_enabled ?? true,
    combo_qty: String(settings.combo_qty ?? 3),
    combo_price: Number(settings.combo_price ?? 100).toFixed(2).replace(".", ","),
  });
  const [uploading, setUploading] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const set = (k: "store_name" | "slogan" | "whatsapp_number" | "instagram" | "logo_url" | "announcement" | "combo_qty" | "combo_price") => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value });

  const onLogo = async (f: File) => {
    setUploading(true);
    setMsg(null);
    try {
      const url = await uploadImage(f, "marca");
      setForm((prev) => ({ ...prev, logo_url: url }));
    } catch (e) {
      setMsg({ ok: false, text: `Falha no envio do logo: ${(e as Error).message}` });
    } finally {
      setUploading(false);
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await saveSettings({
            ...form,
            combo_qty: Number(form.combo_qty),
            combo_price: Number(form.combo_price.replace(/\./g, "").replace(",", ".")),
          });
          setMsg(r.ok ? { ok: true, text: "Configurações salvas. A loja já foi atualizada." } : { ok: false, text: r.error });
          if (r.ok) router.refresh();
        });
      }}
      className="max-w-2xl space-y-5 rounded-[var(--radius-md)] border border-border bg-background p-4 sm:p-6"
    >
      {msg && (
        <p role="status" className={`rounded-[var(--radius)] border px-4 py-3 text-sm ${msg.ok ? "border-primary/50 bg-primary/10 text-primary" : "border-danger/50 bg-danger/10 text-danger"}`}>
          {msg.text}
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="store_name" className="label">Nome da loja</label>
          <input id="store_name" required value={form.store_name} onChange={set("store_name")} className="input" />
        </div>
        <div>
          <label htmlFor="slogan" className="label">Slogan</label>
          <input id="slogan" value={form.slogan} onChange={set("slogan")} className="input" />
        </div>
        <div>
          <label htmlFor="whatsapp" className="label">WhatsApp opcional (com 55 e DDD)</label>
          <input id="whatsapp" inputMode="numeric" value={form.whatsapp_number} onChange={set("whatsapp_number")} className="input" placeholder="5511999998888" />
          <p className="mt-1 text-xs text-subtle">Só números. É para esse número que os pedidos vão.</p>
        </div>
        <div>
          <label htmlFor="instagram" className="label">Instagram</label>
          <div className="flex items-center rounded-[var(--radius)] border border-border focus-within:border-primary">
            <span className="pl-3 text-subtle">@</span>
            <input id="instagram" value={form.instagram} onChange={set("instagram")} className="min-h-[2.75rem] w-full bg-transparent px-1 text-base text-text focus:outline-none" />
          </div>
        </div>
      </div>

      <div className="rounded-[var(--radius)] border border-border p-4">
        <div className="flex items-start gap-3">
          <button
            type="button"
            role="switch"
            aria-checked={form.black_friday}
            aria-label="Modo Black Friday"
            onClick={() => setForm({ ...form, black_friday: !form.black_friday })}
            className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors ${form.black_friday ? "bg-primary" : "bg-border"}`}
          >
            <span className={`absolute top-0.5 size-5 rounded-full bg-background transition-all ${form.black_friday ? "left-[22px]" : "left-0.5"}`} />
          </button>
          <div>
            <p className="text-sm font-semibold">
              Modo Black Friday <span className={`ml-1 text-xs font-normal ${form.black_friday ? "text-primary" : "text-subtle"}`}>{form.black_friday ? "Ligado" : "Desligado"}</span>
            </p>
            <p className="mt-0.5 text-xs text-subtle">Mostra o banner de Black Friday no topo da página inicial e as fitas de oferta. Desligue quando a campanha acabar.</p>
          </div>
        </div>
      </div>

      <div className="rounded-[var(--radius)] border border-border p-4">
        <div className="flex items-start gap-3">
          <button
            type="button"
            role="switch"
            aria-checked={form.combo_enabled}
            aria-label="Combo"
            onClick={() => setForm({ ...form, combo_enabled: !form.combo_enabled })}
            className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors ${form.combo_enabled ? "bg-primary" : "bg-border"}`}
          >
            <span className={`absolute top-0.5 size-5 rounded-full bg-background transition-all ${form.combo_enabled ? "left-[22px]" : "left-0.5"}`} />
          </button>
          <div className="flex-1">
            <p className="text-sm font-semibold">
              Combo <span className={`ml-1 text-xs font-normal ${form.combo_enabled ? "text-primary" : "text-subtle"}`}>{form.combo_enabled ? "Ligado" : "Desligado"}</span>
            </p>
            <p className="mt-0.5 text-xs text-subtle">
              Promoção do tipo &quot;leve 3 por R$ 100&quot;. Só valem as peças que você marcar como <strong>Combo</strong> em Produtos (na lista ou ao editar). A sacola aplica o desconto sozinha.
            </p>
            <div className="mt-3 grid max-w-xs grid-cols-2 gap-3">
              <div>
                <label htmlFor="combo_qty" className="label">Leve (peças)</label>
                <input id="combo_qty" inputMode="numeric" value={form.combo_qty} onChange={set("combo_qty")} className="input" />
              </div>
              <div>
                <label htmlFor="combo_price" className="label">Por (R$)</label>
                <input id="combo_price" inputMode="decimal" value={form.combo_price} onChange={set("combo_price")} className="input" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div>
        <label htmlFor="announcement" className="label">Faixa de avisos (topo do site)</label>
        <textarea id="announcement" rows={2} value={form.announcement} onChange={set("announcement")} className="input" placeholder="PERFUMARIA ÁRABE | CONSULTE A ENTREGA" />
        <p className="mt-1 text-xs text-subtle">Frases que passam rolando no topo de todas as páginas. Separe cada frase com uma barra &quot;|&quot;. Deixe vazio para esconder a faixa.</p>
      </div>

      <div>
        <p className="label">Logo</p>
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative h-24 w-32 overflow-hidden rounded-[var(--radius)] border border-border bg-surface">
            {form.logo_url && <Image src={form.logo_url} alt="Logo atual" fill sizes="128px" className="object-contain" />}
          </div>
          <button type="button" disabled={uploading} onClick={() => file.current?.click()} className="btn btn-ghost">
            <UploadIcon className="size-4" /> {uploading ? "Enviando..." : "Trocar logo"}
          </button>
          {form.logo_url !== "/logo-wide.png" && (
            <button type="button" onClick={() => setForm({ ...form, logo_url: "/logo-wide.png" })} className="text-xs text-muted underline-offset-4 hover:text-primary hover:underline">
              Voltar ao logo original
            </button>
          )}
          <input ref={file} type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && onLogo(e.target.files[0])} />
        </div>
      </div>

      <button disabled={pending || uploading} className="btn btn-primary">{pending ? "Salvando..." : "Salvar configurações"}</button>
    </form>
  );
}
