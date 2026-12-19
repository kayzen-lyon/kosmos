import type { Metadata } from "next"
import Link from "next/link"
import { breadcrumbLd, pageMeta } from "@/lib/seo"
import { JsonLd } from "@/components/site/json-ld"
import { PageHeader, PageShell } from "@/components/site/page-shell"
import { PageSources } from "@/components/site/page-sources"
import { fichesConstellations, MOIS, type FicheConstellation } from "@/lib/constellations"

export const metadata: Metadata = pageMeta({
  title: "Les 88 constellations",
  description:
    "Les 88 constellations officielles, chacune avec sa carte, ses étoiles les plus brillantes, ses objets de Messier et la meilleure période pour l'observer depuis la France.",
  path: "/ciel/constellations",
})

const GROUPES: { titre: string; mois: number[] }[] = [
  { titre: "Ciel d'hiver", mois: [11, 0, 1] },
  { titre: "Ciel de printemps", mois: [2, 3, 4] },
  { titre: "Ciel d'été", mois: [5, 6, 7] },
  { titre: "Ciel d'automne", mois: [8, 9, 10] },
]

const ETIQUETTE: Record<FicheConstellation["visibilite"], string> = {
  circumpolaire: "Toute l'année",
  visible: "Visible",
  partielle: "En partie",
  invisible: "Hémisphère sud",
}

export default function ConstellationsPage() {
  const fiches = fichesConstellations()
  const boreales = fiches.filter((f) => f.visibilite !== "invisible")
  const australes = fiches.filter((f) => f.visibilite === "invisible")

  const Carte = ({ f }: { f: FicheConstellation }) => (
    <li>
      <Link href={`/ciel/constellations/${f.slug}`} className="panel-lien h-full p-4">
        <span className="block font-display font-semibold">{f.c.nom}</span>
        {f.c.latin !== f.c.nom && <span className="block text-xs italic text-muted-foreground">{f.c.latin}</span>}
        <span className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span>{ETIQUETTE[f.visibilite]}</span>
          {f.visibilite !== "invisible" && f.visibilite !== "circumpolaire" && <span>minuit en {MOIS[f.moisMinuit]}</span>}
          {f.messier.length > 0 && <span>{f.messier.length} Messier</span>}
        </span>
      </Link>
    </li>
  )

  return (
    <PageShell wide>
      <JsonLd
        data={breadcrumbLd([
          { nom: "Le ciel", path: "/ciel" },
          { nom: "Les 88 constellations", path: "/ciel/constellations" },
        ])}
      />
      <PageHeader surtitre="Atlas" titre="Les 88 constellations">
        Depuis 1922, l&apos;Union astronomique internationale découpe le ciel en 88 régions, comme les pays d&apos;une carte. Les voici
        classées par saison : celle où chaque constellation passe au plus haut vers minuit, le meilleur moment pour l&apos;observer.
      </PageHeader>

      <div className="space-y-14">
        {GROUPES.map((g) => {
          const liste = boreales.filter((f) => g.mois.includes(f.moisMinuit) && f.visibilite !== "circumpolaire")
          return (
            <section key={g.titre} aria-labelledby={`g-${g.mois[0]}`}>
              <h2 id={`g-${g.mois[0]}`} className="text-h2 mb-5">
                {g.titre} <span className="font-mono text-base font-normal text-muted-foreground">{liste.length}</span>
              </h2>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {liste.map((f) => (
                  <Carte key={f.slug} f={f} />
                ))}
              </ul>
            </section>
          )
        })}
        {(
          [
            ["Visibles toute l'année (circumpolaires)", boreales.filter((f) => f.visibilite === "circumpolaire")],
            ["Invisibles depuis la France", australes],
          ] as const
        ).map(([titre, liste]) => (
          <section key={titre} aria-label={titre}>
            <h2 className="text-h2 mb-5">
              {titre} <span className="font-mono text-base font-normal text-muted-foreground">{liste.length}</span>
            </h2>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {liste.map((f) => (
                <Carte key={f.slug} f={f} />
              ))}
            </ul>
          </section>
        ))}
      </div>

      <PageSources ids={["hyg", "d3-celestial", "openngc"]} note="Visibilité calculée pour la latitude de Lyon (45,8° N), valable pour toute la France métropolitaine à quelques degrés près." />
    </PageShell>
  )
}
