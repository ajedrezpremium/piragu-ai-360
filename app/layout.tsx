import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Inter } from "next/font/google";
import "./globals.css";
import { PiraguFloatingAgent } from "@/components/PiraguFloatingAgent";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SettingsProvider } from "@/components/SettingsProvider";
import { PwaRegistrar } from "@/components/PwaRegistrar";
import { SITE_NAME, SITE_URL } from "@/lib/site";

// Necesario para que cada página se renderice con el nonce CSP de la petición.
export const dynamic = "force-dynamic";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

const DESCRIPTION =
  "Plataforma agéntica para a Federación Galega de Piragüismo e BFSport (v3.0): seguridade real na auga con IPS, check-in/out e SOS, turismo náutico con reservas, clubes, balizas GPS, directorio, galería e asistente IA.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "PIRAGU AI 360 | Fegapiraguismo · BFSport",
    template: "%s | PIRAGU AI 360",
  },
  description: DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "piragüismo",
    "Galicia",
    "Fegapiraguismo",
    "BFSport",
    "IA",
    "agente",
    "kayak",
    "seguridad na auga",
    "IPS",
    "check-in",
    "SOS",
    "turismo náutico",
    "directorio",
    "galería",
    "balizas GPS",
    "zonas peligrosas",
  ],
  authors: [{ name: "Federación Galega de Piragüismo · BFSport" }],
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    title: "PIRAGU AI",
    statusBarStyle: "black-translucent",
  },
  openGraph: {
    type: "website",
    locale: "gl_ES",
    alternateLocale: ["es_ES", "en_GB"],
    url: SITE_URL,
    siteName: SITE_NAME,
    title: "PIRAGU AI 360 | Fegapiraguismo · BFSport",
    description: DESCRIPTION,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "PIRAGU AI 360 — plataforma agéntica de piragüismo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "PIRAGU AI 360 | Fegapiraguismo · BFSport",
    description: DESCRIPTION,
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0A192F",
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: SITE_NAME,
  url: SITE_URL,
  description: DESCRIPTION,
  applicationCategory: "SportsApplication",
  operatingSystem: "Web",
  inLanguage: ["gl", "es", "en"],
  offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
  publisher: {
    "@type": "Organization",
    name: "Federación Galega de Piragüismo",
    alternateName: "FEGAPI",
    url: "https://www.fegapi.es",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const nonce = headers().get("x-nonce") ?? undefined;
  return (
    <html lang="gl" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased bg-ocean-900 text-foam`}>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-cyan-electric focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ocean-950"
        >
          Saltar ao contido principal
        </a>
        <script
          type="application/ld+json"
          nonce={nonce}
          // El navegador oculta el atributo nonce (valor vacío al leerlo), por lo que
          // React vería un desajuste de hidratación falso. Es un script de datos, no ejecutable.
          suppressHydrationWarning
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
        />
        <SettingsProvider>
          <div className="relative flex min-h-screen flex-col">
            <PwaRegistrar />
            <Navbar />
            <main id="main-content" className="flex-1" tabIndex={-1}>
              {children}
            </main>
            <Footer />
            <PiraguFloatingAgent />
          </div>
        </SettingsProvider>
      </body>
    </html>
  );
}
