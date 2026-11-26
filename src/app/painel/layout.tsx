import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Painel", template: "%s | Painel" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: LayoutProps<"/painel">) {
  return <div className="flex min-h-full flex-1 flex-col bg-background">{children}</div>;
}
