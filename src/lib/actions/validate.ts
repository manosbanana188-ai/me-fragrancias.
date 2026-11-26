import "server-only";
import { SUPABASE_URL } from "@/lib/supabase/env";

const STORAGE_PREFIX = `${SUPABASE_URL}/storage/v1/object/public/products/`;

/** Só aceita imagens do próprio site ("/arquivo") ou do bucket de fotos da loja. */
export const isAllowedImageUrl = (url: string) =>
  (url.startsWith("/") && !url.startsWith("//") && !url.includes("..")) || url.startsWith(STORAGE_PREFIX);
