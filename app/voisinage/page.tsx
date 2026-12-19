import type { Metadata } from "next"
import { etape } from "@/lib/nav"
import { breadcrumbLd, pageMeta } from "@/lib/seo"
import { JsonLd } from "@/components/site/json-ld"
import { SceneFrame } from "@/components/scene/scene-frame"
import { NeighborhoodViewer } from "@/components/scene/scenes"
import { SuiteParcours } from "@/components/site/suite-parcours"
import { PageHeader, PageShell } from "@/components/site/page-shell"
import { PageSources } from "@/components/site/page-sources"
import { NeighborsFileSchema } from "@/lib/data-schemas"
import { readPublicData } from "@/lib/public-data"
import { nomAffiche } from "@/lib/stars"
import { formatNumber, pcToLy } from "@/lib/units"

export const metadata: Metadata = pageMeta({
  title: "Notre voisinage stellaire",
  description:
    "Les étoiles situées à moins de 5 parsecs (16 années-lumière) du Soleil, en 3D, d'après le catalogue HYG.",
  path: "/voisinage",
})

/** Classe spectrale principale (O, B, A, F, G, K, M, ou D pour les naines blanches), en ignorant les préfixes « d » et « sd ». */
function classe(spect: string | null): string | null {
  if (!spect) return null
  const m = /^(?:sd|d)?([OBAFGKMDLTY])/.exec(spect)
  return m ? m[1] : null
}

export default function VoisinagePage() {
  const file = readPublicData("voisinage.json", NeighborsFileSchema)
  const stars = file.etoiles
  const nbM = stars.filter((s) => classe(s.spect) === "M").length
  const nbD = stars.filter((s) => classe(s.spect) === "D").length
  const nbVisibles = stars.filter((s) => s.mag <= 6.5).length
  const proche = stars[0]

  return (
    <PageShell wide>
      <JsonLd data={breadcrumbLd([{ nom: "Voisinage", path: "/voisinage" }])} />
      <PageHeader surtitre={etape("/voisinage")} titre="Notre voisinage stellaire">
        Les {stars.length} étoiles connues à moins de 5 parsecs du Soleil, placées à leur vraie distance. Les cercles marquent 1, 2, 3, 4 et
        5 parsecs.
      </PageHeader>

      <SceneFrame
        label="Carte 3D des étoiles voisines"
        className="h-[70dvh] min-h-[460px] cadre-scene"
        fallback={<p>Le tableau sous la scène liste toutes les étoiles voisines avec leur distance.</p>}
      >
        <NeighborhoodViewer stars={stars} />
      </SceneFrame>
      <p className="legende">
        Distances et directions réelles (1 unité = 1 parsec). La taille des points dépend de la luminosité de l&apos;étoile et n&apos;est
        pas à l&apos;échelle. Les traits verticaux relient chaque étoile au plan de l&apos;équateur céleste, pour aider à lire la
        profondeur.
      </p>

      <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-[2fr_3fr] [&>*]:min-w-0">
        <section className="prose-cosmos space-y-4" aria-labelledby="comprendre">
          <h2 id="comprendre" className="text-2xl font-semibold">
            Ce que montre cette carte
          </h2>
          <p>
            Un <strong>parsec</strong> vaut environ {formatNumber(pcToLy(1), 2)} années-lumière. L&apos;étoile la plus proche du Soleil,{" "}
            {nomAffiche(proche.nom)}, est à {formatNumber(proche.dist, 3)} parsec, soit {formatNumber(pcToLy(proche.dist), 2)}{" "}
            années-lumière.
          </p>
          <p>
            Sur les {stars.length} étoiles de ce catalogue à moins de 5 parsecs, <strong>{nbM}</strong> sont des naines rouges (type
            spectral M) et {nbD} des naines blanches (type D). Seules <strong>{nbVisibles}</strong> sont assez brillantes pour être vues à
            l&apos;œil nu (magnitude 6,5 ou moins) : la plupart de nos voisines sont trop faibles pour être aperçues sans instrument.
          </p>
          <p>
            Le catalogue HYG rassemble les étoiles connues des grands relevés (Hipparcos, Yale, Gliese). Des étoiles très faibles ou des
            naines brunes proches peuvent manquer : cette liste n&apos;est pas un recensement complet.
          </p>
        </section>

        <section aria-labelledby="liste">
          <h2 id="liste" className="mb-3 text-2xl font-semibold">
            Liste des étoiles voisines
          </h2>
          <div
            className="max-h-[32rem] cadre-tableau overflow-y-auto"
            tabIndex={0}
            aria-label="Tableau défilant des étoiles voisines"
          >
            <table className="tableau">
              <caption className="sr-only">Étoiles à moins de 5 parsecs, de la plus proche à la plus lointaine</caption>
              <thead className="sticky top-0">
                <tr>
                  <th scope="col" className="p-2">
                    Étoile
                  </th>
                  <th scope="col" className="p-2 text-right">
                    Distance
                  </th>
                  <th scope="col" className="p-2">
                    Type
                  </th>
                  <th scope="col" className="p-2 text-right">
                    Magnitude
                  </th>
                </tr>
              </thead>
              <tbody>
                {stars.map((s, i) => (
                  <tr key={`${s.nom}-${i}`}>
                    <th scope="row" className="p-2 text-left font-medium">
                      {nomAffiche(s.nom)}
                    </th>
                    <td className="p-2 text-right font-mono">{formatNumber(pcToLy(s.dist), 2)} al</td>
                    <td className="p-2 font-mono text-xs">{s.spect ?? "n. d."}</td>
                    <td className="p-2 text-right font-mono">{formatNumber(s.mag, 2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <PageSources
        ids={["hyg", "nasa-imagine-proxima", "nasa-types-etoiles"]}
        note={`Étoiles : ${file.meta.source}, extraction du ${file.meta.dateExtraction}. Fichier dérivé public/data/voisinage.json sous CC BY-SA 4.0.`}
      />
      <SuiteParcours actuel="/voisinage" />
    </PageShell>
  )
}
