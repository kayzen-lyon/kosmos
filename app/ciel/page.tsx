import type { Metadata } from "next"
import { etape } from "@/lib/nav"
import { breadcrumbLd, pageMeta } from "@/lib/seo"
import { JsonLd } from "@/components/site/json-ld"
import { SceneFrame } from "@/components/scene/scene-frame"
import { SkyExplorer } from "@/components/scene/scenes"
import { ChoixLieu } from "@/components/site/choix-lieu"
import { SuiteParcours } from "@/components/site/suite-parcours"
import { PageHeader, PageShell } from "@/components/site/page-shell"
import { PageSources } from "@/components/site/page-sources"
import { ConstellationsFileSchema, StarsFileSchema } from "@/lib/data-schemas"
import { readPublicData } from "@/lib/public-data"
import { nomAffiche } from "@/lib/stars"
import { slugConstellation } from "@/lib/constellations"
import Link from "next/link"
import { formatNumber, pcToLy } from "@/lib/units"

export const metadata: Metadata = pageMeta({
  title: "Le ciel étoilé",
  description:
    "Les 8 920 étoiles visibles à l'œil nu et les 88 constellations, d'après le catalogue HYG. Recherche, noms, distances.",
  path: "/ciel",
})

export default function CielPage() {
  const stars = readPublicData("stars.json", StarsFileSchema)
  const cons = readPublicData("constellations.json", ConstellationsFileSchema)
  const conName = new Map(cons.constellations.map((c) => [c.id, c.nom]))
  const brightest = stars.etoiles.slice(0, 20)

  return (
    <PageShell wide>
      <JsonLd data={breadcrumbLd([{ nom: "Le ciel", path: "/ciel" }])} />
      <PageHeader surtitre={etape("/ciel")} titre="Le ciel étoilé">
        Toutes les étoiles visibles à l&apos;œil nu dans un ciel très noir, à leur vraie place, et les 88 constellations. Clique sur une
        étoile ou cherche-la par son nom.
      </PageHeader>

      <ChoixLieu className="mb-4" />
      <SceneFrame
        label="Carte 3D du ciel"
        className="h-[75dvh] min-h-[480px] cadre-scene"
        fallback={<p>Les tableaux sous la carte listent les étoiles les plus brillantes et les constellations.</p>}
      >
        <SkyExplorer />
      </SceneFrame>
      <p className="legende">
        Le ciel vu depuis la ville choisie, à la date et à l&apos;heure de ton choix : le sol cache ce qui est sous l&apos;horizon (bouton
        « Horizon » pour voir la sphère entière). Taille des points selon l&apos;éclat (magnitude), couleur selon l&apos;indice B-V. Le fond
        s&apos;éclaircit au crépuscule et de jour, mais les étoiles restent dessinées.
      </p>

      <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-[3fr_2fr] [&>*]:min-w-0">
        <section aria-labelledby="brillantes">
          <h2 id="brillantes" className="mb-3 text-2xl font-semibold">
            Les 20 étoiles les plus brillantes
          </h2>
          <div className="cadre-tableau">
            <table className="tableau">
              <caption className="sr-only">Étoiles classées par magnitude apparente (hors Soleil)</caption>
              <thead>
                <tr>
                  <th scope="col" className="p-2">
                    Étoile
                  </th>
                  <th scope="col" className="p-2">
                    Constellation
                  </th>
                  <th scope="col" className="p-2 text-right">
                    Magnitude
                  </th>
                  <th scope="col" className="p-2 text-right">
                    Distance
                  </th>
                </tr>
              </thead>
              <tbody>
                {brightest.map((s) => (
                  <tr key={`${s[0]}-${s[1]}`}>
                    <th scope="row" className="p-2 text-left font-medium">
                      {s[5] ? nomAffiche(s[5]) : s[6]}
                      {s[6] && <span className="ml-2 text-xs font-normal text-muted-foreground">{s[6]}</span>}
                    </th>
                    <td className="p-2">{s[7] ? conName.get(s[7]) : "—"}</td>
                    <td className="p-2 text-right font-mono">{formatNumber(s[2], 2)}</td>
                    <td className="p-2 text-right font-mono">{s[8] === null ? "n. d." : `${formatNumber(pcToLy(s[8]), 0)} al`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Plus la magnitude est petite, plus l&apos;étoile est brillante. « al » = années-lumière. Une distance très grande est moins
            précise.
          </p>
        </section>

        <section aria-labelledby="constellations">
          <h2 id="constellations" className="mb-3 text-2xl font-semibold">
            Les 88 constellations
          </h2>
          <p className="mb-4 text-sm text-muted-foreground">
            Chaque nom ouvre une fiche avec sa carte, ses étoiles et ses objets à voir.{" "}
            <Link href="/ciel/constellations" className="lien">
              Voir l&apos;atlas par saison
            </Link>
          </p>
          <ul className="columns-2 gap-4 text-sm sm:columns-3">
            {[...cons.constellations]
              .sort((a, b) => a.nom.localeCompare(b.nom, "fr"))
              .map((c) => (
                <li key={c.id} className="break-inside-avoid py-0.5">
                  <Link href={`/ciel/constellations/${slugConstellation(c)}`} className="lien">
                    {c.nom}
                  </Link>{" "}
                  <span className="text-xs text-muted-foreground">({c.id})</span>
                </li>
              ))}
          </ul>
        </section>
      </div>

      <PageSources
        ids={["hyg", "d3-celestial", "astronomy-engine"]}
        note={`Étoiles : ${stars.meta.source}, extraction du ${stars.meta.dateExtraction} — fichier dérivé public/data/stars.json sous CC BY-SA 4.0. Tracés et noms des constellations : d3-celestial (BSD-3-Clause).`}
      />
      <SuiteParcours actuel="/ciel" />
    </PageShell>
  )
}
