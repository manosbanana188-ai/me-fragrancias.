import { SITE_URL } from "./supabase/env";

/** Fotos do seed ficam em /public; as do admin vêm do Storage com URL absoluta. */
export const absoluteUrl = (url: string) => (url.startsWith("http") ? url : `${SITE_URL}${url.startsWith("/") ? "" : "/"}${url}`);

export const productUrl = (slug: string) => `${SITE_URL}/produto/${slug}`;
