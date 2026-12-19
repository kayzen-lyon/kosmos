import type { Metadata } from "next"
import { breadcrumbLd, pageMeta } from "@/lib/seo"
import { JsonLd } from "@/components/site/json-ld"
import { PageHeader, PageShell } from "@/components/site/page-shell"
import { PageSources } from "@/components/site/page-sources"
import { ExplorateurSoleil } from "@/components/soleil/explorateur-soleil"

export const metadata: Metadata = pageMeta({
  title: "Le Soleil aujourd'hui",
  description:
    "Lever, coucher, midi solaire, durée du jour et crépuscules pour ta ville, la courbe de l'année, les équinoxes et solstices, et le Soleil du jour vu par la sonde SDO de la NASA.",
  path: "/soleil",
})

const SDO = [
  {
    src: "https://sdo.gsfc.nasa.gov/assets/img/latest/latest_1024_HMIIC.jpg",
    titre: "En lumière visible",
    texte: "La surface (photosphère) et ses taches solaires, des régions plus froides où le champ magnétique est intense.",
  },
  {
    src: "https://sdo.gsfc.nasa.gov/assets/img/latest/latest_1024_0171.jpg",
    titre: "En ultraviolet lointain (17,1 nm)",
    texte: "La couronne à environ 600 000 °C : les boucles dessinent les lignes du champ magnétique.",
  },
]

export default function SoleilPage() {
  return (
    <PageShell wide>
      <JsonLd data={breadcrumbLd([{ nom: "Le Soleil", path: "/soleil" }])} />
      <PageHeader surtitre="Notre étoile" titre="Le Soleil aujourd'hui">
        Les heures du Soleil pour ta ville, calculées dans ton navigateur à la minute près, et le Soleil tel que la sonde SDO de la NASA
        le photographie en ce moment.
      </PageHeader>

      <ExplorateurSoleil />

      <section aria-labelledby="sdo" className="mt-20">
        <p className="eyebrow mb-3">Images de moins d&apos;une heure</p>
        <h2 id="sdo" className="text-h2 mb-6">
          Le Soleil vu par SDO
        </h2>
        <div className="grid gap-6 md:grid-cols-2">
          {SDO.map((i) => (
            <figure key={i.src} className="panel overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element -- image renouvelée en continu par la NASA */}
              <img src={i.src} alt={`Le Soleil ${i.titre.toLowerCase()}, image du jour de la sonde SDO`} width={1024} height={1024} loading="lazy" decoding="async" className="aspect-square w-full bg-black object-cover" />
              <figcaption className="p-5">
                <p className="font-display font-semibold">{i.titre}</p>
                <p className="mt-1 text-sm text-muted-foreground">{i.texte}</p>
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="encadre mt-6">
          Ne regarde jamais le Soleil directement, ni avec des jumelles ou un télescope sans filtre solaire homologué : quelques secondes
          suffisent à brûler la rétine, sans douleur.
        </p>
      </section>

      <PageSources
        ids={["astronomy-engine", "nasa-sdo"]}
        note="Heures calculées avec astronomy-engine (vérifiées à la minute près contre l'USNO pour Lyon). Lever et coucher : bord supérieur du Soleil à l'horizon, réfraction comprise."
      />
    </PageShell>
  )
}
