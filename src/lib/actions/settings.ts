"use server";
import { assertAdmin } from "@/lib/supabase/admin-guard";
import { revalidateStore } from "./revalidate";
import { isAllowedImageUrl } from "./validate";

export async function saveSettings(input: {
  store_name: string;
  slogan: string;
  whatsapp_number: string;
  instagram: string;
  logo_url: string;
  announcement: string;
  black_friday: boolean;
  combo_enabled: boolean;
  combo_qty: number;
  combo_price: number;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const whatsapp = input.whatsapp_number.replace(/\D/g, "");
  if (!input.store_name.trim()) return { ok: false, error: "Informe o nome da loja." };
  if (whatsapp && (whatsapp.length < 12 || whatsapp.length > 13))
    return { ok: false, error: "WhatsApp no formato internacional: 55 + DDD + número (ex.: 5511999998888)." };

  if (input.logo_url.trim() && !isAllowedImageUrl(input.logo_url.trim())) return { ok: false, error: "Logo com endereço inválido. Envie o logo pelo botão Trocar logo." };
  if (input.store_name.length > 60 || input.slogan.length > 120) return { ok: false, error: "Nome ou slogan muito longo." };
  if (!Number.isInteger(input.combo_qty) || input.combo_qty < 2 || input.combo_qty > 10)
    return { ok: false, error: "Combo: a quantidade de peças precisa ser de 2 a 10." };
  if (!(input.combo_price > 0) || input.combo_price > 100000) return { ok: false, error: "Combo: informe o preço do combo." };
  const supabase = await assertAdmin();
  const { error } = await supabase
    .from("settings")
    .update({
      store_name: input.store_name.trim(),
      slogan: input.slogan.trim() || null,
      whatsapp_number: whatsapp,
      instagram: input.instagram.trim().replace(/^@/, "").replace(/^https?:\/\/(www\.)?instagram\.com\//, "").replace(/\/$/, "") || null,
      logo_url: input.logo_url.trim() || null,
      announcement: input.announcement.split("|").map((t) => t.trim()).filter(Boolean).join(" | ").slice(0, 400) || null,
      black_friday: input.black_friday,
      combo_enabled: input.combo_enabled,
      combo_qty: input.combo_qty,
      combo_price: Math.round(input.combo_price * 100) / 100,
    })
    .eq("id", 1);
  if (error) return { ok: false, error: error.message };
  revalidateStore("/painel/configuracoes");
  return { ok: true };
}
