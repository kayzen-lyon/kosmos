import type { Metadata } from "next"
import { etape } from "@/lib/nav"
import { breadcrumbLd, pageMeta } from "@/lib/seo"
import { JsonLd } from "@/components/site/json-ld"
import Link from "next/link"
import { SceneFrame } from "@/components/scene/scene-frame"
import { SolarSystemExplorer } from "@/components/scene/scenes"
import { SuiteParcours } from "@/components/site/suite-parcours"
import { PageHeader, PageShell } from "@/components/site/page-shell"
import { PageSources } from "@/components/site/page-sources"
import { TOURS } from "@/lib/tours-data"

export const metadata: Metadata = pageMeta({
  title: "Le Système solaire en 3D",
  description:
    "Les planètes du Système solaire à leur position réelle, à la date de ton choix, en échelle pédagogique ou réelle.",
  path: "/systeme-solaire",
})

export default function SystemeSolairePage() {
  return (
    <PageShell wide>
      <JsonLd data={breadcrumbLd([{ nom: "Système solaire", path: "/systeme-solaire" }])} />
      <PageHeader surtitre={etape("/systeme-solaire")} titre="Le Système solaire">
        Les huit planètes et Pluton tournent autour du Soleil. Ici, leurs positions sont <strong>calculées</strong> pour la date choisie :
        fais avancer le temps, change d&apos;échelle, clique sur une planète.
      </PageHeader>

      <SceneFrame
        label="Système solaire en 3D"
        className="h-[78dvh] min-h-[520px] cadre-scene"
        fallback={
          <p>
            Consulte les{" "}
            <Link href="/planetes" className="underline">
              fiches des planètes
            </Link>{" "}
            pour leurs distances au Soleil.
          </p>
        }
      >
        <SolarSystemExplorer tours={TOURS} />
      </SceneFrame>

      <div className="mt-10 grid gap-8 md:grid-cols-2">
        <section className="prose-cosmos">
          <h2>Pourquoi deux échelles ?</h2>
          <p>
            Le Système solaire est presque vide. Si la Terre était une bille de 1 cm, le Soleil serait une boule de 1,1 m placée à 117 m, et
            Neptune une petite bille à 3,5 km ! En <strong>échelle réelle</strong>, les planètes deviennent donc invisibles : c&apos;est
            normal.
          </p>
          <p>
            L&apos;<strong>échelle pédagogique</strong> triche, et le dit : les distances sont compressées (on utilise la racine carrée de
            la distance) et les planètes sont grossies. Les directions, elles, restent justes.
          </p>
        </section>
        <section className="prose-cosmos">
          <h2>D&apos;où viennent les positions ?</h2>
          <p>
            Elles sont calculées dans ton navigateur par la bibliothèque libre Astronomy Engine. Nous les avons comparées aux éphémérides de
            référence du JPL (NASA) : pour la Terre au 1er janvier 2025, l&apos;écart est d&apos;environ 900 km, soit 0,2 % de la distance
            Terre-Lune ou 0,0006 % de la distance Terre-Soleil : à l&apos;échelle du Système solaire, c&apos;est négligeable.
          </p>
          <p>Les étoiles du fond sont de vraies étoiles (catalogue HYG), placées dans leur vraie direction.</p>
        </section>
      </div>

      <PageSources
        ids={[
          "astronomy-engine",
          "jpl-horizons",
          "nasa-factsheet",
          "solar-system-scope",
          "usgs-pluton",
          "hyg",
          "threejs",
          "react-three",
          "imcce-saisons-2025",
          "imcce-oppositions",
          "nasa-equinoxes-solstices",
          "nasa-mars-opposition-2025",
          "nasa-apod-mars-boucle",
        ]}
        note="Visites guidées : dates d'après l'IMCCE et la NASA. Textures des planètes : Solar System Scope (CC BY 4.0). Pluton : mosaïque New Horizons (NASA / JHUAPL / SwRI / LPI, via l'USGS)."
      />
      <SuiteParcours actuel="/systeme-solaire" />
    </PageShell>
  )
}
