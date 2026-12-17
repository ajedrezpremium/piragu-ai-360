import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { PiraguFloatingAgent } from "@/components/PiraguFloatingAgent";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SettingsProvider } from "@/components/SettingsProvider";
import { SiteControls } from "@/components/SiteControls";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "PIRAGU AI 360 | Fegapiraguismo · BFSport",
  description:
    "Plataforma agéntica oficial de innovación para a Federación Galega de Piragüismo e Business Factory Sport. Demo v1.0.",
  keywords: ["piragüismo", "Galicia", "Fegapiraguismo", "BFSport", "IA", "agente", "kayak"],
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="gl" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased bg-ocean-900 text-foam`}>
        <SettingsProvider>
          <div className="relative min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
            <SiteControls />
            <PiraguFloatingAgent />
          </div>
        </SettingsProvider>
      </body>
    </html>
  );
}
