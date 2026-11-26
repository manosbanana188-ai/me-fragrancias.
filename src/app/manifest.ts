import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ME Fragrâncias | Perfumes árabes e importados",
    short_name: "ME Fragrâncias",
    description: "Perfumes árabes e importados. Explore a coleção e monte seu pedido.",
    start_url: "/",
    display: "standalone",
    background_color: "#24151b",
    theme_color: "#24151b",
    lang: "pt-BR",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
