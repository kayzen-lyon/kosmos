import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { pageMeta } from "@/lib/seo"
import { CielDuMois, deMois, titreMois } from "@/components/ciel-du-mois/ciel-du-mois"
import { cleMois, lireMois, moisArchives } from "@/lib/ciel-du-mois"

type Props = { params: Promise<{ mois: string }> }

export const revalidate = 86400

/** Pages générées à l'avance : du premier mois des archives au mois prochain ; les autres le sont à la première visite. */
export const generateStaticParams = () => moisArchives().map((mois) => ({ mois }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const m = lireMois((await params).mois)
  if (!m) return {}
  return pageMeta({
    title: titreMois(m.annee, m.mois),
    description: `Les planètes, la Lune, les étoiles filantes et les rapprochements ${deMois(m.mois)} ${m.annee}, calculés pour la France.`,
    path: `/ciel-du-mois/${cleMois(m.annee, m.mois)}`,
  })
}

export default async function MoisPage({ params }: Props) {
  const m = lireMois((await params).mois)
  if (!m) notFound()
  return <CielDuMois annee={m.annee} mois={m.mois} path={`/ciel-du-mois/${cleMois(m.annee, m.mois)}`} />
}
