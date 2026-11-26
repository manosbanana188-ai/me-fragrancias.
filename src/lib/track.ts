"use client";
import { createClient } from "./supabase/client";

/** Registra o clique no WhatsApp sem bloquear a abertura do link. */
export function trackWhatsAppClick(productId: string | null, variantId: string | null = null) {
  try {
    void createClient()
      .from("whatsapp_clicks")
      .insert({ product_id: productId, variant_id: variantId })
      .then(() => undefined);
  } catch {
    // métrica nunca pode quebrar o pedido
  }
}
