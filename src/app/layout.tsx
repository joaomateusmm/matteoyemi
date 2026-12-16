import type { Metadata, Viewport } from "next";
import BottomNav from "@/components/BottomNav";
import TopHeader from "@/components/TopHeader";
import "./globals.css";

export const metadata: Metadata = {
  title: "Diário do Matteo",
  description: "Diário de cuidados do bebê Matteo Yemi",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600&family=Nunito:wght@400;600;700;800&display=swap"
        />
      </head>
      <body suppressHydrationWarning>
        <div className="mx-auto max-w-180 pt-3.5 pb-30 px-3 md:px-0">
          <TopHeader />
          {children}
        </div>
        <BottomNav />
      </body>
    </html>
  );
}
