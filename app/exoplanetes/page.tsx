import type { Metadata } from "next"
import { etape } from "@/lib/nav"
import { absolu, breadcrumbLd, pageMeta } from "@/lib/seo"
import { JsonLd } from "@/components/site/json-ld"
import ExoplanetExplorer from "@/components/exoplanets/exoplanet-explorer"
import { SuiteParcours } from "@/components/site/suite-parcours"
import { PageHeader, PageShell } from "@/components/site/page-shell"
import { PageSources } from "@/components/site/page-sources"
import { ExoplanetsFileSchema } from "@/lib/data-schemas"
import { readPublicData } from "@/lib/public-data"
import { formatNumber } from "@/lib/units"

export const metadata: Metadata = pageMeta({
  title: "Les exoplanètes",
  description:
    "Toutes les exoplanètes confirmées du NASA Exoplanet Archive : découvertes par année, méthodes de détection, tailles et périodes.",
  path: "/exoplanetes",
})

export default function ExoplanetesPage() {
  const file = readPublicData("exoplanets.json", ExoplanetsFileSchema)
  const total = file.planetes.length
  const [d] = file.meta.dateExtraction.split("T")
  const date = new Date(`${d}T12:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })

  return (
    <PageShell wide>
      <JsonLd data={breadcrumbLd([{ nom: "Exoplanètes", path: "/exoplanetes" }])} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Dataset",
          name: "Exoplanètes confirmées",
          description: file.meta.description,
          inLanguage: "fr-FR",
          url: absolu("/exoplanetes"),
          isBasedOn: file.meta.sourceUrl,
          license: file.meta.licence,
          dateModified: file.meta.dateExtraction,
          creator: { "@type": "Organization", name: file.meta.source },
          distribution: { "@type": "DataDownload", encodingFormat: "application/json", contentUrl: absolu("/data/exoplanets.json") },
        }}
      />
      <PageHeader surtitre={etape("/exoplanetes")} titre="Les exoplanètes">
        Une exoplanète tourne autour d&apos;une autre étoile que le Soleil. Le catalogue de la NASA en comptait {formatNumber(total, 0)}{" "}
        confirmées le {date}, date de notre extraction.
      </PageHeader>

      <div className="mb-8 encadre">
        Ces graphiques montrent des <strong>valeurs de catalogue, pas des images</strong> : presque toutes ces planètes n&apos;ont jamais
        été photographiées. On les détecte de façon indirecte, par leur effet sur la lumière ou le mouvement de leur étoile.
      </div>

      <section className="mb-14" aria-labelledby="methodes">
        <h2 id="methodes" className="text-h2">
          Comment les trouve-t-on ?
        </h2>
        <ul className="mt-8 grid gap-px overflow-hidden rounded-carte border border-hairline bg-[hsl(var(--hairline))] sm:grid-cols-2 lg:grid-cols-4">
          {METHODES.map((m) => (
            <li key={m.nom} className="flex flex-col gap-4 bg-background p-6">
              <svg viewBox="0 0 120 48" aria-hidden="true" className="h-12 w-full text-accent">
                {m.dessin}
              </svg>
              <h3 className="text-lg">{m.nom}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{m.texte}</p>
            </li>
          ))}
        </ul>
      </section>

      <ExoplanetExplorer />

      <PageSources
        ids={["nasa-exoplanet-archive", "nasa-exoplanetes-definition", "nasa-exoplanetes-detection", "recharts"]}
        note={`Données : ${file.meta.source}, extraction du ${file.meta.dateExtraction}. ${file.meta.remerciement ?? ""}`}
      />
      <SuiteParcours actuel="/exoplanetes" />
    </PageShell>
  )
}

const trait = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const }

/** Les quatre grandes méthodes de détection, chacune avec un petit schéma de ce que l'on mesure. */
const METHODES = [
  {
    nom: "Transit",
    texte: "Quand la planète passe devant son étoile, la lumière de l'étoile baisse un tout petit peu, de façon régulière.",
    dessin: <path {...trait} d="M2 14h34c4 0 5 18 10 18h28c5 0 6-18 10-18h34" />,
  },
  {
    nom: "Vitesses radiales",
    texte: "La planète fait légèrement « tanguer » son étoile, ce qui décale sa lumière vers le bleu, puis vers le rouge.",
    dessin: <path {...trait} d="M2 24c10-18 20-18 29 0s19 18 29 0 20-18 29 0 19 18 29 0" />,
  },
  {
    nom: "Microlentille",
    texte: "Une étoile et sa planète, en passant devant une étoile plus lointaine, amplifient brièvement sa lumière.",
    dessin: <path {...trait} d="M2 40h36c8 0 12-34 22-34s14 34 22 34h36M74 40c2-8 4-8 6 0" />,
  },
  {
    nom: "Imagerie directe",
    texte: "La planète est photographiée, en masquant la lumière de l'étoile. C'est encore rare.",
    dessin: (
      <>
        <circle cx="48" cy="24" r="11" fill="currentColor" opacity="0.25" />
        <circle cx="48" cy="24" r="17" {...trait} strokeDasharray="2 4" opacity="0.6" />
        <circle cx="88" cy="16" r="3.5" fill="currentColor" />
      </>
    ),
  },
]
