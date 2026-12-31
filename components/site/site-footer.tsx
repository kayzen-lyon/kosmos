import Link from "next/link"
import { OUTILS, PARCOURS, SITE } from "@/lib/nav"

export function SiteFooter() {
  return (
    <footer className="grain relative overflow-hidden border-t border-hairline bg-[hsl(232_40%_4%)]">
      {/* Avis demandé à tous, sans contrepartie : la gratuité ne dépend jamais d'un avis (règles de Google). */}
      <div className="border-b border-hairline">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-6 py-5 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <p className="max-w-3xl text-sm leading-relaxed text-white/80">
            <strong className="font-semibold text-white">{"Kosmos est gratuit et s'explore sans compte."}</strong> {"Ce site vous a été utile ? Votre avis Google, positif ou non, aide d'autres personnes à nous découvrir."}
          </p>
          <div className="flex shrink-0 flex-wrap gap-x-6">
            <a href="https://www.kayzen-lyon.com/avis-google" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-sm font-semibold text-white underline underline-offset-4 transition-colors hover:text-white">
              {"Laisser un avis Google"} <span className="sr-only">{"(nouvel onglet)"}</span>
            </a>
            <a href="https://zip.kayzen-lyon.com/" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-sm font-semibold text-white underline underline-offset-4 transition-colors hover:text-white">
              {"K. Zip"} <span className="sr-only">{"(nouvel onglet)"}</span>
            </a>
            <a href="https://www.kayzen-lyon.com/produits" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-sm font-semibold text-white underline underline-offset-4 transition-colors hover:text-white">
              {"Tous les outils KAYZEN"} <span className="sr-only">{"(nouvel onglet)"}</span>
            </a>
          </div>
        </div>
      </div>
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
            <a href="https://contact.kayzen-lyon.com/kosmos" className="transition-colors hover:text-foreground">
              Contact
            </a>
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
