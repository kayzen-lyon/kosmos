import Link from "next/link"
import { BookOpen, CircleHelp, Image as ImageIcon, Library, Orbit, Satellite } from "lucide-react"
import { Globe } from "@/components/planets/globe"
import { Compteur } from "@/components/site/compteur"
import { SiteFooter } from "@/components/site/site-footer"
import { SceneFrame } from "@/components/scene/scene-frame"
import { GalaxyViewer } from "@/components/scene/scenes"
import { ConstellationsFileSchema, ExoplanetsFileSchema, MessierFileSchema, StarsFileSchema } from "@/lib/data-schemas"
import { OUTILS, PARCOURS, etape } from "@/lib/nav"
import { PLANETS } from "@/lib/planets"
import { readPublicData } from "@/lib/public-data"

/** Chiffres comptés dans les fichiers de données au build : aucune valeur écrite à la main. */
function chiffresCles() {
  return [
    { valeur: readPublicData("stars.json", StarsFileSchema).etoiles.length, libelle: "étoiles visibles à l'œil nu", href: "/ciel" },
    {
      valeur: readPublicData("constellations.json", ConstellationsFileSchema).constellations.length,
      libelle: "constellations",
      href: "/ciel",
    },
    {
      valeur: readPublicData("exoplanets.json", ExoplanetsFileSchema).planetes.length,
      libelle: "exoplanètes confirmées",
      href: "/exoplanetes",
    },
    { valeur: readPublicData("messier.json", MessierFileSchema).objets.length, libelle: "objets de Messier", href: "/galaxies" },
    { valeur: PLANETS.length, libelle: "fiches de planètes", href: "/planetes" },
  ]
}

/** Icône fine (1,5 px) de chaque outil. */
const ICONES_OUTILS: Record<string, typeof Orbit> = {
  "/en-direct": Satellite,
  "/image-du-jour": ImageIcon,
  "/asteroides": Orbit,
  "/quiz": CircleHelp,
  "/glossaire": BookOpen,
  "/sources": Library,
}

function Fleche({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={`fleche h-4 w-4 ${className}`}>
      <path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

export default function Accueil() {
  const chiffres = chiffresCles()
  return (
    <>
      <main id="contenu" tabIndex={-1} className="outline-none">
        {/* Hero : la galaxie occupe tout l'écran, le texte est posé sur un voile qui reste transparent aux clics. */}
        <div className="relative h-dvh min-h-[640px] pt-[var(--header-h)]">
          <SceneFrame
            label="Galaxie spirale en 3D (vue d'artiste)"
            className="h-full"
            fallback={<p>Une galaxie spirale est un disque d&apos;étoiles aux bras enroulés autour d&apos;un bulbe central.</p>}
          >
            <GalaxyViewer decalage={0.3} />
          </SceneFrame>

          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black_72%,transparent_90%)] bg-[linear-gradient(180deg,hsl(var(--background)/0.95)_12%,hsl(var(--background)/0.55)_45%,transparent_70%)] lg:bg-[radial-gradient(ellipse_80%_110%_at_0%_50%,hsl(var(--background)/0.95)_30%,hsl(var(--background)/0.7)_55%,transparent_80%)]"
          />

          <div className="pointer-events-none absolute inset-x-0 top-[calc(var(--header-h)+2rem)] lg:top-1/2 lg:-translate-y-1/2">
            <div className="mx-auto max-w-7xl px-4 sm:px-6">
              <div className="apparition pointer-events-auto max-w-2xl space-y-4 sm:space-y-6">
                <p className="eyebrow">Atlas éducatif · données ouvertes et citées</p>
                <h1 className="text-h1">
                  Explorer l&apos;Univers, <em>du plus proche au plus lointain</em>
                </h1>
                <p className="measure leading-relaxed text-foreground/80 max-sm:hidden sm:text-lg">
                  Des planètes à leur vraie position, le ciel étoilé réel, des milliers d&apos;exoplanètes : chaque donnée vient d&apos;une
                  source ouverte et citée.
                </p>
                <div className="flex flex-wrap items-center gap-3 sm:pt-1">
                  <Link href="/systeme-solaire" className="btn-action group">
                    Commencer par le Système solaire
                    <Fleche />
                  </Link>
                  <Link href="/ciel" className="btn-quiet group max-sm:hidden">
                    Voir le ciel étoilé
                  </Link>
                </div>
                <p className="flex max-w-md items-start gap-2.5 border-l border-accent/60 pl-3 text-sm text-muted-foreground">
                  <span>
                    <strong className="font-semibold text-foreground">Vue d&apos;artiste, modèle simplifié</strong> — cette galaxie est
                    générée par ordinateur ; ce n&apos;est pas une carte de la Voie lactée.
                  </span>
                </p>
              </div>
            </div>
          </div>
          <a
            href="#decouvrir"
            className="absolute bottom-24 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-xs text-muted-foreground transition-colors hover:text-foreground lg:flex"
          >
            Découvrir
            <span aria-hidden className="indice-defilement block h-8 w-px overflow-hidden bg-foreground/15">
              <span className="block h-1/2 w-px bg-foreground/70" />
            </span>
          </a>
        </div>

        {/* Bandeau des chiffres : un repère fort, sans couleur d'action. */}
        <div id="decouvrir" className="scroll-mt-[var(--header-h)]" />
        <section aria-labelledby="chiffres-titre" className="grain border-y border-hairline bg-[hsl(232_40%_4%)]">
          <h2 id="chiffres-titre" className="sr-only">
            Le site en chiffres
          </h2>
          <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-px bg-[hsl(var(--hairline))] lg:grid-cols-5">
            {chiffres.map((c) => (
              <li key={c.libelle} className="bg-[hsl(232_40%_4%)] last:col-span-2 lg:last:col-span-1">
                <Link href={c.href} className="group block px-4 py-8 transition-colors hover:bg-foreground/[0.03] sm:px-6">
                  <span className="block font-display text-5xl font-bold tabular-nums tracking-tight sm:text-6xl">
                    <Compteur valeur={c.valeur} />
                  </span>
                  <span className="mt-2 block text-sm text-muted-foreground group-hover:text-foreground">{c.libelle}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="planetes-titre" className="border-b border-hairline">
          <div className="mx-auto max-w-7xl px-4 pt-20 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="eyebrow mb-4">{etape("/planetes")} · Les planètes</p>
                <h2 id="planetes-titre" className="text-h2">
                  Dix mondes, une fiche chacun
                </h2>
              </div>
              <Link href="/planetes" className="btn-quiet group">
                Toutes les fiches
                <Fleche />
              </Link>
            </div>
          </div>
          <div className="defilement-x relative mt-10 snap-x snap-mandatory overflow-x-auto pb-16">
            <ul className="mx-auto flex w-max gap-4 px-4 sm:px-6">
              {PLANETS.map((p, i) => (
                <li key={p.slug} className="shrink-0 snap-start">
                  <Link
                    href={`/planetes/${p.slug}`}
                    className="group flex w-36 flex-col items-center rounded-carte border border-transparent px-3 py-5 text-center transition-colors duration-300 hover:border-hairline hover:bg-card/60"
                  >
                    <Globe
                      slug={p.slug}
                      duree={40 + i * 6}
                      className="h-24 w-24 transition-transform duration-700 ease-sortie group-hover:scale-110"
                    />
                    <span className="mt-4 font-display text-lg font-bold tracking-tight">{p.nom}</span>
                    <span className="mt-0.5 font-mono text-[0.6875rem] text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="parcours-titre" className="bg-starfield grain">
          <div className="mx-auto grid max-w-7xl gap-12 px-4 py-24 sm:px-6 lg:grid-cols-[1fr_2fr] lg:gap-20">
            <div className="lg:sticky lg:top-[calc(var(--header-h)+3rem)] lg:self-start">
              <p className="eyebrow mb-4">Du proche au lointain</p>
              <h2 id="parcours-titre" className="text-h2">
                Le parcours
              </h2>
              <p className="measure mt-5 leading-relaxed text-muted-foreground">
                Huit étapes, de notre voisinage immédiat jusqu&apos;aux limites de l&apos;Univers observable. Tu peux les suivre dans
                l&apos;ordre ou piocher.
              </p>
            </div>

            <ol className="border-t border-hairline">
              {PARCOURS.map((p, i) => (
                <li key={p.href} className="border-b border-hairline">
                  <Link
                    href={p.href}
                    className="group grid grid-cols-[3rem_1fr_auto] items-baseline gap-x-4 py-6 transition-colors sm:grid-cols-[4.5rem_1fr_auto] sm:py-7"
                  >
                    <span className="font-mono text-xs text-muted-foreground transition-colors group-hover:text-accent">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span>
                      <span className="block font-display font-bold tracking-tight text-3xl leading-tight sm:text-4xl">{p.titre}</span>
                      <span className="mt-1.5 block text-muted-foreground">{p.description}</span>
                    </span>
                    <Fleche className="self-center text-muted-foreground transition-colors group-hover:text-foreground" />
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section aria-labelledby="outils-titre" className="border-t border-hairline">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
            <div className="mb-10">
              <p className="eyebrow mb-4">À côté du parcours</p>
              <h2 id="outils-titre" className="text-h2">
                Et aussi
              </h2>
            </div>
            <ul className="grid gap-px overflow-hidden rounded-carte border border-hairline bg-[hsl(var(--hairline))] sm:grid-cols-2 lg:grid-cols-3">
              {OUTILS.map((p) => (
                <li key={p.href} className="bg-background">
                  <Link href={p.href} className="group flex h-full flex-col justify-between gap-6 p-6 transition-colors hover:bg-card">
                    <span>
                      {(() => {
                        const Icone = ICONES_OUTILS[p.href]
                        return Icone ? (
                          <span className="mb-5 inline-flex h-10 w-10 items-center justify-center rounded-full border border-hairline text-accent transition-colors group-hover:border-accent/40">
                            <Icone className="h-[1.125rem] w-[1.125rem]" strokeWidth={1.5} aria-hidden />
                          </span>
                        ) : null
                      })()}
                      <span className="block font-display text-lg font-semibold">{p.titre}</span>
                      <span className="mt-1.5 block text-sm leading-relaxed text-muted-foreground">{p.description}</span>
                    </span>
                    <Fleche className="text-muted-foreground transition-colors group-hover:text-foreground" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
        <section aria-labelledby="appel-titre" className="relative overflow-hidden border-t border-hairline">
          <div aria-hidden className="halo-appel pointer-events-none absolute inset-0" />
          <div className="relative mx-auto max-w-3xl px-4 py-24 text-center sm:px-6 sm:py-28">
            <p className="eyebrow mb-5">Prêt pour le voyage ?</p>
            <h2 id="appel-titre" className="text-h2">
              Commence par notre étoile, <em>finis aux confins de l&apos;Univers</em>
            </h2>
            <p className="measure mx-auto mt-5 leading-relaxed text-muted-foreground">
              Huit étapes, des données réelles et sourcées, et un quiz pour vérifier ce que tu as retenu.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link href="/systeme-solaire" className="btn-action group">
                Lancer le parcours
                <Fleche />
              </Link>
              <Link href="/quiz" className="btn-quiet">
                Faire le quiz
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
