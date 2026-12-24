import Link from "next/link"
import { OUTILS, PARCOURS, SITE } from "@/lib/nav"

export function SiteFooter() {
  return (
    <footer className="grain relative overflow-hidden border-t border-hairline bg-[hsl(232_40%_4%)]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 pb-10 pt-16 text-sm sm:px-6 md:grid-cols-[2fr_1fr_1fr]">
        <div className="space-y-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/kosmos-embleme.webp" alt="" width={417} height={297} loading="lazy" decoding="async" className="h-14 w-auto" />
          <p className="eyebrow">Atlas éducatif · données ouvertes</p>
          <p className="measure text-muted-foreground">{SITE.description}</p>
          <p className="measure text-muted-foreground">
            Site indépendant, non affilié à la NASA, à l&apos;ESA ni à aucune agence spatiale. Les données et images proviennent de sources
            ouvertes, toutes citées sur la{" "}
            <Link href="/sources" className="text-foreground underline decoration-foreground/25 underline-offset-4 hover:decoration-accent">
              page Sources
            </Link>
            .
          </p>
          <p className="text-muted-foreground">
            {SITE.nom} est un projet{" "}
            <a href={SITE.editeurUrl} className="font-semibold text-foreground underline decoration-foreground/25 underline-offset-4 hover:decoration-accent">
              {SITE.editeur}
            </a>
            .
          </p>
        </div>
        <nav aria-label="Parcours (pied de page)">
          <p className="eyebrow mb-4">Parcours</p>
          <ul className="space-y-2 text-muted-foreground">
            {PARCOURS.map((i) => (
              <li key={i.href}>
                <Link href={i.href} className="transition-colors hover:text-foreground">
                  {i.titre}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Outils (pied de page)">
          <p className="eyebrow mb-4">Outils</p>
          <ul className="space-y-2 text-muted-foreground">
            {OUTILS.map((i) => (
              <li key={i.href}>
                <Link href={i.href} className="transition-colors hover:text-foreground">
                  {i.titre}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      {/* Signature : le nom du site en très grand, purement décoratif. */}
      <p
        aria-hidden
        className="pointer-events-none select-none px-4 text-center font-display font-bold tracking-tight text-[clamp(5rem,22vw,20rem)] leading-[0.8] text-transparent [-webkit-text-stroke:1px_hsl(var(--foreground)/0.12)] [background:linear-gradient(180deg,hsl(var(--foreground)/0.09),transparent_85%)] [-webkit-background-clip:text] [background-clip:text]"
      >
        {SITE.nom}
      </p>
      <div className="relative border-t border-hairline">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 pb-20 pt-5 text-xs text-muted-foreground sm:px-6 sm:pb-5 sm:pr-20">
          <p>
            © {new Date().getFullYear()} {SITE.editeur} · {SITE.nom}
          </p>
          <p className="flex flex-wrap gap-x-5 gap-y-1">
            <Link href="/sources" className="transition-colors hover:text-foreground">
              Sources et licences
            </Link>
            <Link href="/mentions-legales" className="transition-colors hover:text-foreground">
              Mentions légales
            </Link>
            <Link href="/confidentialite" className="transition-colors hover:text-foreground">
              Confidentialité
            </Link>
            <Link href="/accessibilite" className="transition-colors hover:text-foreground">
              Accessibilité
            </Link>
            <a href="https://github.com/kayzen-lyon/kosmos" className="transition-colors hover:text-foreground">
              Code source (licence MIT)
            </a>
            <a href="#contenu" className="transition-colors hover:text-foreground">
              Haut de page ↑
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
