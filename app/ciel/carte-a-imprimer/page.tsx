import type { Metadata } from "next"
import { breadcrumbLd, pageMeta } from "@/lib/seo"
import { JsonLd } from "@/components/site/json-ld"
import { PageHeader, PageShell } from "@/components/site/page-shell"
import { PageSources } from "@/components/site/page-sources"
import { CarteAImprimer } from "@/components/ciel/carte-a-imprimer"

export const metadata: Metadata = pageMeta({
  title: "Carte du ciel à imprimer",
  description:
    "Une carte du ciel noir sur blanc pour la date, l'heure et la ville de ton choix : étoiles, constellations, Lune et planètes, prête à imprimer pour observer.",
  path: "/ciel/carte-a-imprimer",
})

export default function CarteAImprimerPage() {
  return (
    <PageShell>
      <JsonLd
        data={breadcrumbLd([
          { nom: "Le ciel", path: "/ciel" },
          { nom: "Carte à imprimer", path: "/ciel/carte-a-imprimer" },
        ])}
      />
      <div className="sans-impression">
        <PageHeader surtitre="Le ciel" titre="Carte du ciel à imprimer">
          Choisis ta ville, la date et l&apos;heure : la carte montre tout le ciel au-dessus de toi, noir sur blanc, avec les constellations,
          la Lune et les planètes. Imprime-la et emporte-la dehors, avec une lampe rouge pour la lire.
        </PageHeader>
      </div>
      <CarteAImprimer />
      <div className="sans-impression">
        <PageSources
          ids={["hyg", "d3-celestial", "astronomy-engine"]}
          note="Étoiles : catalogue HYG (Hipparcos). Figures des constellations : d3-celestial. Lune et planètes : astronomy-engine. Coordonnées de l'an 2000, sans la précession (un tiers de degré en 2026)."
        />
      </div>
    </PageShell>
  )
}
