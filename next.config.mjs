/**
 * Politique de sécurité du contenu (production uniquement : le serveur de développement a besoin d'« eval »).
 * Images : toute source HTTPS, car l'image du jour et les galeries viennent de serveurs de la NASA et de l'ESA.
 */
const csp = [
  "default-src 'self'",
  // Sillage (mesure d'audience KAYZEN sans cookie) : chargement de s.js et envoi des visites.
  "script-src 'self' 'unsafe-inline' https://sillage.kayzen-lyon.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "media-src 'self' https:",
  "font-src 'self'",
  "connect-src 'self' https://sillage.kayzen-lyon.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ")

const securite = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(self), payment=(), usb=(), browsing-topics=(), fullscreen=(self)",
  },
  ...(process.env.NODE_ENV === "production" ? [{ key: "Content-Security-Policy", value: csp }] : []),
]

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    unoptimized: true,
  },
  // Formulaire de contact commun aux sites KAYZEN.
  async redirects() {
    return [{ source: "/contact", destination: "https://contact.kayzen-lyon.com/kosmos", permanent: false }]
  },
  async headers() {
    return [{ source: "/:path*", headers: securite }]
  },
}

export default nextConfig

// Donne accès aux liaisons Cloudflare (KV…) pendant « next dev ». Pas sur Vercel : chaque processus de construction
// y lancerait son propre simulateur Cloudflare, et leurs bases SQLite se bloquent entre elles (erreur SQLITE_BUSY).
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare"
if (!process.env.VERCEL) initOpenNextCloudflareForDev()
