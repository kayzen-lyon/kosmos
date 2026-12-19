import type { Metadata } from "next"
import { etape } from "@/lib/nav"
import { breadcrumbLd, pageMeta } from "@/lib/seo"
import { JsonLd } from "@/components/site/json-ld"
import { SceneFrame } from "@/components/scene/scene-frame"
import { GalaxyViewer } from "@/components/scene/scenes"
import { SuiteParcours } from "@/components/site/suite-parcours"
import { PageHeader, PageShell } from "@/components/site/page-shell"
import { PageSources } from "@/components/site/page-sources"
import { MessierFileSchema } from "@/lib/data-schemas"
import { readPublicData } from "@/lib/public-data"
import { formatRa, formatDec } from "@/lib/stars"
import { formatNumber } from "@/lib/units"

export const metadata: Metadata = pageMeta({
  title: "Les galaxies",
  description:
    "Spirales, spirales barrées, elliptiques, irrégulières : un modèle 3D à manipuler, les galaxies du catalogue de Messier et des images de Hubble et Webb.",
  path: "/galaxies",
})

/** Images vérifiées sur esahubble.org et esawebb.org (titre et crédit recopiés de la page d'origine). Licence CC BY 4.0. */
const IMAGES = [
  {
    id: "heic0506a",
    site: "esahubble",
    titre: "La galaxie du Tourbillon (M51) et sa compagne",
    original: "Out of this whirl: The Whirlpool Galaxy (M51) and companion galaxy",
    credit: "NASA, ESA, S. Beckwith (STScI), and The Hubble Heritage Team (STScI/AURA)",
    source: "esa-hubble",
  },
  {
    id: "heic0710a",
    site: "esahubble",
    titre: "M81, une galaxie spirale",
    original: "Hubble photographs grand design spiral galaxy M81",
    credit:
      "NASA, ESA and the Hubble Heritage Team (STScI/AURA). Acknowledgment: A. Zezas and J. Huchra (Harvard-Smithsonian Center for Astrophysics)",
    source: "esa-hubble",
  },
  {
    id: "heic1502a",
    site: "esahubble",
    titre: "La galaxie d'Andromède (M31), vue en détail",
    original: "Sharpest ever view of the Andromeda Galaxy",
    credit:
      "NASA, ESA, J. Dalcanton (University of Washington, USA), B. F. Williams (University of Washington, USA), L. C. Johnson (University of Washington, USA), the PHAT team, and R. Gendler.",
    source: "esa-hubble",
  },
  {
    id: "heic0817a",
    site: "esahubble",
    titre: "NGC 1275, galaxie au cœur de l'amas de Persée",
    original: "Magnetic monster NGC 1275",
    credit: "NASA, ESA and Andy Fabian (University of Cambridge, UK)",
    source: "esa-hubble",
  },
  {
    id: "weic2211a",
    site: "esawebb",
    titre: "La galaxie de la Roue de chariot vue par Webb",
    original: "Cartwheel Galaxy (NIRCam and MIRI Composite Image)",
    credit: "NASA, ESA, CSA, STScI",
    source: "esa-webb",
  },
  {
    id: "heic0611b",
    site: "esahubble",
    titre: "Le champ ultra-profond de Hubble",
    original: "Hubble Ultra Deep Field",
    credit: "NASA, ESA, and S. Beckwith (STScI) and the HUDF Team",
    source: "esa-hubble",
  },
] as const

export default function GalaxiesPage() {
  const messier = readPublicData("messier.json", MessierFileSchema)
  const galaxies = messier.objets.filter((o) => o.type === "Galaxie")
  const parType = new Map<string, number>()
  for (const o of messier.objets) parType.set(o.type, (parType.get(o.type) ?? 0) + 1)

  return (
    <PageShell wide>
      <JsonLd data={breadcrumbLd([{ nom: "Galaxies", path: "/galaxies" }])} />
      <PageHeader surtitre={etape("/galaxies")} titre="Les galaxies">
        Une galaxie rassemble des milliards d&apos;étoiles, du gaz et de la poussière. Choisis une forme, modifie ses réglages, puis compare
        avec de vraies images prises par les télescopes spatiaux.
      </PageHeader>

      <SceneFrame
        label="Modèle 3D de galaxie (vue d'artiste)"
        className="h-[72dvh] min-h-[480px] cadre-scene"
        fallback={<p>Les galaxies se classent en spirales, spirales barrées, elliptiques et irrégulières.</p>}
      >
        <GalaxyViewer showPresets />
      </SceneFrame>
      <p className="legende font-medium text-foreground/85">
        Vue d&apos;artiste, modèle simplifié — pas une carte de la Voie lactée ni d&apos;une galaxie réelle. Les étoiles sont tirées au
        hasard selon une forme choisie.
      </p>

      <section className="prose-cosmos mt-12 max-w-3xl space-y-4" aria-labelledby="formes">
        <h2 id="formes" className="text-2xl font-semibold">
          Quatre grandes familles
        </h2>
        <p>
          Les astronomes classent les galaxies d&apos;après leur forme. Les <strong>spirales</strong> ont un disque plat et des bras
          enroulés autour d&apos;un bulbe central ; chez les <strong>spirales barrées</strong>, les bras partent des extrémités d&apos;une
          barre d&apos;étoiles qui traverse le centre. Les <strong>elliptiques</strong> ont une forme d&apos;œuf, sans bras. Les{" "}
          <strong>irrégulières</strong> n&apos;ont pas de forme bien définie.
        </p>
        <p>
          Notre galaxie, la Voie lactée, est une spirale barrée. Comme nous sommes à l&apos;intérieur, personne ne l&apos;a jamais
          photographiée de l&apos;extérieur : toutes les images « de la Voie lactée vue de loin » sont des vues d&apos;artiste.
        </p>
      </section>

      <section className="mt-12" aria-labelledby="images">
        <h2 id="images" className="mb-4 text-2xl font-semibold">
          De vraies galaxies, vues par Hubble et Webb
        </h2>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {IMAGES.map((img) => {
            const page = `https://${img.site}.org/images/${img.id}/`
            return (
              <li key={img.id}>
                <figure className="group h-full overflow-hidden panel">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`https://cdn.${img.site}.org/archives/images/screen/${img.id}.jpg`}
                    alt={img.titre}
                    loading="lazy"
                    decoding="async"
                    width={800}
                    height={600}
                    className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-sortie group-hover:scale-[1.03]"
                  />
                  <figcaption className="relative space-y-1.5 border-t border-hairline bg-card p-4 text-sm">
                    <p className="font-display font-semibold">{img.titre}</p>
                    <p className="text-xs text-muted-foreground">
                      Crédit : {img.credit} — CC BY 4.0.{" "}
                      <a href={page} className="lien" rel="noopener noreferrer" target="_blank">
                        <span lang="en">{img.original}</span>
                      </a>
                    </p>
                  </figcaption>
                </figure>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="mt-12" aria-labelledby="messier">
        <h2 id="messier" className="mb-3 text-2xl font-semibold">
          Les galaxies du catalogue de Messier
        </h2>
        <p className="mb-4 max-w-3xl text-muted-foreground">
          Au XVIII<sup>e</sup> siècle, Charles Messier a dressé une liste d&apos;objets flous du ciel. Elle compte aujourd&apos;hui{" "}
          {messier.objets.length} objets dans nos données, dont {galaxies.length} galaxies :{" "}
          {[...parType.entries()]
            .sort((a, b) => b[1] - a[1])
            .map(([t, n]) => `${n} × ${t.toLowerCase()}`)
            .join(", ")}
          . Le catalogue OpenNGC n&apos;attribue M102 à aucun objet : nous suivons la NASA, qui l&apos;identifie à la galaxie du Fuseau (NGC 5866).
        </p>
        <div className="cadre-tableau">
          <table className="tableau">
            <caption className="sr-only">Galaxies du catalogue de Messier, par numéro</caption>
            <thead>
              <tr>
                <th scope="col" className="p-2">
                  Objet
                </th>
                <th scope="col" className="p-2">
                  Nom
                </th>
                <th scope="col" className="p-2">
                  Constellation
                </th>
                <th scope="col" className="p-2">
                  Position (J2000)
                </th>
                <th scope="col" className="p-2 text-right">
                  Magnitude
                </th>
                <th scope="col" className="p-2 text-right">
                  Taille apparente
                </th>
              </tr>
            </thead>
            <tbody>
              {galaxies.map((g) => (
                <tr key={g.m}>
                  <th scope="row" className="p-2 text-left font-medium">
                    M{g.m}
                    {g.ngc && <span className="ml-2 text-xs font-normal text-muted-foreground">{g.ngc}</span>}
                  </th>
                  <td className="p-2">
                    {g.nom ?? "—"}
                  </td>
                  <td className="p-2">{g.con ?? "—"}</td>
                  <td className="p-2 whitespace-nowrap font-mono text-xs">
                    {formatRa(g.ra)} · {formatDec(g.dec)}
                  </td>
                  <td className="p-2 text-right font-mono">{g.mag === null ? "n. d." : formatNumber(g.mag, 1)}</td>
                  <td className="p-2 text-right font-mono">{g.dimension === null ? "n. d." : `${formatNumber(g.dimension, 1)}′`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="legende">
          Taille apparente : grand axe en minutes d&apos;arc (la pleine Lune mesure environ 32′ en moyenne, d&apos;après la fiche NASA de la
          Lune). « n. d. » : donnée non disponible.
        </p>
      </section>

      <PageSources
        ids={["openngc", "esa-hubble", "esa-webb", "nasa-galaxies", "nasa-types-galaxies", "nssdc-lune", "nasa-hubble-m102"]}
        note={`Catalogue de Messier : ${messier.meta.source}, extraction du ${messier.meta.dateExtraction}. ${messier.meta.remerciement ?? ""}`}
      />
      <SuiteParcours actuel="/galaxies" />
    </PageShell>
  )
}
