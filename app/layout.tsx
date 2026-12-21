import type { Metadata, Viewport } from "next"
import { Outfit, Plus_Jakarta_Sans } from "next/font/google"
import { ScrollState } from "@/components/site/scroll-state"
import { SiteHeader } from "@/components/site/site-header"
import { SCRIPT_NUIT } from "@/lib/nuit"
import { SITE } from "@/lib/nav"
import { siteLd } from "@/lib/seo"
import { JsonLd } from "@/components/site/json-ld"
import "./globals.css"

/** Charte KAYZEN : Plus Jakarta Sans (texte, navigation, libellés) et Outfit (titres, boutons), toutes deux variables. */
const body = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-body", display: "swap" })
const display = Outfit({ subsets: ["latin"], variable: "--font-display", display: "swap" })

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.nom} — ${SITE.slogan}`, template: `%s — ${SITE.nom}` },
  description: SITE.description,
  applicationName: SITE.nom,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: SITE.nom,
    url: "/",
    title: `${SITE.nom} — ${SITE.slogan}`,
    description: SITE.description,
  },
  twitter: { card: "summary_large_image", title: `${SITE.nom} — ${SITE.slogan}`, description: SITE.description },
  referrer: "strict-origin-when-cross-origin",
  formatDetection: { telephone: false, email: false, address: false },
  category: "education",
  authors: [{ name: SITE.editeur, url: SITE.editeurUrl }],
  publisher: SITE.editeur,
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: { title: SITE.nom, statusBarStyle: "black-translucent" },
}

export const viewport: Viewport = {
  themeColor: "#080a14",
  colorScheme: "dark",
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className={`${body.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        {/* Mode nuit rouge : appliqué avant le premier affichage pour éviter un éclair blanc. */}
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_NUIT }} />
        {/* Préconnexion aux serveurs qui fournissent les images affichées depuis leur origine. */}
        <link rel="preconnect" href="https://images-assets.nasa.gov" crossOrigin="" />
        <link rel="dns-prefetch" href="https://apod.nasa.gov" />
        <link rel="dns-prefetch" href="https://cdn.esahubble.org" />
        <link rel="dns-prefetch" href="https://cdn.esawebb.org" />
        <JsonLd data={siteLd()} />
        {/* Sillage : mesure d'audience KAYZEN, sans cookie ni bandeau. */}
        <script defer src="https://sillage.kayzen-lyon.com/s.js" />
      </head>
      <body className="min-h-dvh font-sans antialiased">
        <SiteHeader />
        {children}
        <ScrollState />
      </body>
    </html>
  )
}
