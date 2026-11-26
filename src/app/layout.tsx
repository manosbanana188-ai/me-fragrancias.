import type { Metadata, Viewport } from "next";
import { SITE_URL } from "@/lib/supabase/env";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "ME Fragrâncias | Perfumes árabes e importados", template: "%s | ME Fragrâncias" },
  description: "Perfumes árabes e importados. Explore a coleção e monte seu pedido.",
  applicationName: "ME Fragrâncias",
  openGraph: { type: "website", locale: "pt_BR", siteName: "ME Fragrâncias" },
  twitter: { card: "summary_large_image" },
};

// minimumScale 1: o iPhone não deixa "afastar" a página com a pinça (o zoom para ampliar continua liberado)
export const viewport: Viewport = { themeColor: "#24151b", width: "device-width", initialScale: 1, minimumScale: 1 };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className="grain flex min-h-full flex-col">
        {/* overflow-x: clip aqui (e não no html/body): nada passa da largura da tela, sem mexer na rolagem nativa do iPhone */}
        <div className="flex min-h-full flex-1 flex-col overflow-x-clip">{children}</div>
      </body>
    </html>
  );
}
