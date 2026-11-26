"use client";
import imageCompression from "browser-image-compression";
import { createClient } from "./supabase/client";

/** Comprime no navegador (JPG até 1600px, ~400KB) e envia para o bucket "products". */
export async function uploadImage(file: File, folder = "produtos") {
  const compressed = await imageCompression(file, {
    maxSizeMB: 0.4,
    maxWidthOrHeight: 1600,
    fileType: "image/jpeg",
    initialQuality: 0.82,
    useWebWorker: true,
  });
  const month = new Date().toISOString().slice(0, 7);
  const path = `${folder}/${month}/${crypto.randomUUID()}.jpg`;
  const supabase = createClient();
  const { error } = await supabase.storage.from("products").upload(path, compressed, {
    contentType: "image/jpeg",
    cacheControl: "31536000",
  });
  if (error) throw new Error(error.message);
  return supabase.storage.from("products").getPublicUrl(path).data.publicUrl;
}
