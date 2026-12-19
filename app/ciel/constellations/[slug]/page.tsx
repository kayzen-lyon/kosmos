import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { breadcrumbLd, pageMeta } from "@/lib/seo"
import { JsonLd } from "@/components/site/json-ld"
import { PageHeader, PageShell } from "@/components/site/page-shell"
import { PageSources } from "@/components/site/page-sources"
import { CarteConstellation } from "@/components/ciel/carte-constellation"
import { ficheConstellation, fichesConstellations, MOIS, SAISON_MOIS, TEXTE_VISIBILITE } from "@/lib/constellations"
import { formatNumber } from "@/lib/units"

export const dynamicParams = false

export function generateStaticParams() {
  return fichesConstellations().map((f) => ({ slug: f.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const f = ficheConstellation((await params).slug)
  if (!f) return {}
  const brillante = f.etoiles.find((e) => e.nom)
  return pageMeta({
    title: `${f.c.nom}${f.c.latin !== f.c.nom ? ` (${f.c.latin})` : ""} — constellation`,
    description: `La constellation ${f.c.nom} : sa carte, ${brillante ? `${brillante.nom} et ` : ""}ses étoiles les plus brillantes${f.messier.length ? `, ${f.messier.length} objet${f.messier.length > 1 ? "s" : ""} de Messier` : ""}, et quand l'observer depuis la France.`,
    path: `/ciel/constellations/${f.slug}`,
  })
}

export default async function ConstellationPage({ params }: { params: Promise<{ slug: string }> }) {
  const f = ficheConstellation((await params).slug)
  if (!f) notFound()
  const toutes = fichesConstellations()
  const i = toutes.indexOf(f)
  const [prec, suiv] = [toutes[(i - 1 + toutes.length) % toutes.length], toutes[(i + 1) % toutes.length]]
  const quand =
    f.visibilite === "circumpolaire"
      ? "Visible toute l'année"
      : f.visibilite === "invisible"
        ? "Jamais visible depuis la France"
        : `Au plus haut vers minuit en ${MOIS[f.moisMinuit]}, donc idéale en ${SAISON_MOIS(f.moisMinuit)} ; deux mois plus tard, elle culmine vers 20 h.`

  return (
    <PageShell wide>
      <JsonLd
        data={breadcrumbLd([
          { nom: "Le ciel", path: "/ciel" },
          { nom: "Les 88 constellations", path: "/ciel/constellations" },
          { nom: f.c.nom, path: `/ciel/constellations/${f.slug}` },
        ])}
      />
      <PageHeader surtitre={`Constellation · ${f.c.id}`} titre={f.c.nom}>
        Nom officiel de l&apos;Union astronomique internationale : <span className="italic">{f.c.latin}</span>. {TEXTE_VISIBILITE[f.visibilite]}
      </PageHeader>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <figure>
          <CarteConstellation fiche={f} />
          <figcaption className="legende">
            {f.nombreEtoiles} étoiles visibles à l&apos;œil nu dans un ciel parfait (magnitude 6,5 au plus). Plus le point est gros, plus
            l&apos;étoile est brillante. L&apos;est est à gauche parce qu&apos;on regarde le ciel au-dessus de soi.
          </figcaption>
        </figure>

        <div className="space-y-8">
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-carte border border-hairline bg-[hsl(var(--hairline))] text-sm">
            {(
              [
                ["Quand l'observer", quand],
                ["Position", `ascension droite ${formatNumber(f.c.centre[0] / 15, 1)} h, déclinaison ${f.c.centre[1] > 0 ? "+" : ""}${formatNumber(f.c.centre[1], 0)}°`],
                ["Étoiles à l'œil nu", String(f.nombreEtoiles)],
                ["Objets de Messier", f.messier.length ? f.messier.map((m) => `M${m.m}`).join(", ") : "aucun"],
              ] as const
            ).map(([k, v]) => (
              <div key={k} className="bg-background p-4">
                <dt className="text-xs text-muted-foreground">{k}</dt>
                <dd className="mt-1 leading-snug">{v}</dd>
              </div>
            ))}
          </dl>

          {f.etoiles.length > 0 && (
            <div className="cadre-tableau">
              <table className="tableau">
                <caption className="sr-only">Étoiles les plus brillantes de {f.c.nom}</caption>
                <thead>
                  <tr>
                    <th scope="col">Étoile</th>
                    <th scope="col" className="text-right">
                      Magnitude
                    </th>
                    <th scope="col" className="text-right">
                      Distance
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {f.etoiles.map((e, k) => (
                    <tr key={k}>
                      <th scope="row" className="text-left font-medium">
                        {e.nom ?? e.designation ?? "—"}
                        {e.nom && e.designation && <span className="ml-2 font-normal text-muted-foreground">{e.designation}</span>}
                      </th>
                      <td className="text-right font-mono">{formatNumber(e.mag, 2)}</td>
                      <td className="text-right font-mono">{e.distanceAl ? `${formatNumber(e.distanceAl, 0)} al` : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="text-xs text-muted-foreground">
            Magnitude : plus le nombre est petit, plus l&apos;étoile est brillante. al : années-lumière.
          </p>
        </div>
      </div>

      {f.messier.length > 0 && (
        <section aria-labelledby="messier" className="mt-16">
          <h2 id="messier" className="text-h2 mb-5">
            Les objets de Messier de {f.c.nom}
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {f.messier.map((m) => (
              <li key={m.m} className="panel p-4">
                <p className="font-display font-semibold">
                  M{m.m}
                  {m.nom && <span className="font-normal"> · {m.nom}</span>}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {m.type}
                  {m.mag !== null && ` · magnitude ${formatNumber(m.mag, 1)}`}
                  {m.mag !== null && (m.mag <= 6 ? " · visible aux jumelles, voire à l'œil nu" : m.mag <= 9 ? " · jumelles ou petite lunette" : " · télescope")}
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm">
            <Link href="/galaxies" className="lien">
              Découvrir le catalogue de Messier
            </Link>
          </p>
        </section>
      )}

      <nav aria-label="Autres constellations" className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-6 text-sm">
        <Link href={`/ciel/constellations/${prec.slug}`} className="lien">
          ← {prec.c.nom}
        </Link>
        <Link href="/ciel/constellations" className="lien">
          Les 88 constellations
        </Link>
        <Link href={`/ciel/constellations/${suiv.slug}`} className="lien">
          {suiv.c.nom} →
        </Link>
      </nav>

      <PageSources ids={["hyg", "d3-celestial", "openngc"]} note="Visibilité calculée pour la latitude de Lyon (45,8° N). Distances : parallaxes Hipparcos du catalogue HYG." />
    </PageShell>
  )
}
