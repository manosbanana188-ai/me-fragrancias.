import { AnnouncementBar } from "@/components/store/AnnouncementBar";
import { preload } from "react-dom";
import { CartDrawer } from "@/components/store/CartDrawer";
import { FloatingWhatsApp } from "@/components/store/FloatingWhatsApp";
import { Footer } from "@/components/store/Footer";
import { Header } from "@/components/store/Header";
import { CartProvider } from "@/lib/cart";
import { getCategories, getComboProductIds, getSettings, toComboConfig } from "@/lib/queries";

export default async function StoreLayout({ children }: LayoutProps<"/">) {
  // Prioriza a imagem principal da coleção.
  preload("/perfumes/colecao.webp", { as: "image", fetchPriority: "high" });
  const [settings, categories, comboIds] = await Promise.all([getSettings(), getCategories(), getComboProductIds()]);
  return (
    <CartProvider combo={toComboConfig(settings)} comboIds={comboIds}>
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:bg-primary focus:px-4 focus:py-2 focus:text-on-primary">
        Pular para o conteúdo
      </a>
      <AnnouncementBar text={settings.announcement} />
      <Header categories={categories} storeName={settings.store_name} logoUrl={settings.logo_url} instagram={settings.instagram} />
      <main id="conteudo" className="flex-1">{children}</main>
      <Footer settings={settings} categories={categories} />
      {settings.whatsapp_number && <FloatingWhatsApp number={settings.whatsapp_number} storeName={settings.store_name} />}
      <CartDrawer storeName={settings.store_name} whatsappNumber={settings.whatsapp_number} instagram={settings.instagram} />
    </CartProvider>
  );
}
