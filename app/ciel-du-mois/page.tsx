import type { Metadata } from "next"
import { pageMeta } from "@/lib/seo"
import { CielDuMois } from "@/components/ciel-du-mois/ciel-du-mois"
import { moisCourant } from "@/lib/ciel-du-mois"

export const metadata: Metadata = pageMeta({
  title: "Le ciel du mois",
  description:
    "Chaque mois, les planètes à chercher le soir et le matin, les phases de la Lune, les étoiles filantes, les rapprochements et les constellations, avec les archives des mois passés.",
  path: "/ciel-du-mois",
})

// Recalculée toutes les heures : la page passe au mois suivant peu après minuit, heure de Paris.
export const revalidate = 3600

export default function CielDuMoisPage() {
  const { annee, mois } = moisCourant()
  return <CielDuMois annee={annee} mois={mois} path="/ciel-du-mois" />
}
