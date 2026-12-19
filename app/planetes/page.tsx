import type { Metadata } from "next"
import { etape } from "@/lib/nav"
import { breadcrumbLd, pageMeta } from "@/lib/seo"
import { JsonLd } from "@/components/site/json-ld"
import Link from "next/link"
import { SuiteParcours } from "@/components/site/suite-parcours"
import { PageHeader, PageShell } from "@/components/site/page-shell"
import { PageSources } from "@/components/site/page-sources"
import { Globe } from "@/components/planets/globe"
import { PLANETS, TYPE_LABEL } from "@/lib/planets"
import { formatNumber } from "@/lib/units"

export const metadata: Metadata = pageMeta({
  title: "Les planètes",
  description: "Les fiches des huit planètes du Système solaire et des planètes naines Pluton et Cérès.",
  path: "/planetes",
})

export default function PlanetesPage() {
  return (
    <PageShell wide>
      <JsonLd data={breadcrumbLd([{ nom: "Planètes", path: "/planetes" }])} />
      <PageHeader surtitre={etape("/planetes")} titre="Les planètes">
        Huit planètes, et deux planètes naines pour comparer. Les chiffres viennent des fiches de la NASA (NSSDCA).
      </PageHeader>
      <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-carte border border-hairline bg-[hsl(var(--hairline))] lg:grid-cols-5">
        {PLANETS.map((p, i) => {
          return (
            <li key={p.slug} className="bg-background">
              <Link
                href={`/planetes/${p.slug}`}
                className="group relative flex h-full flex-col overflow-hidden p-5 transition-colors duration-500 hover:bg-card sm:p-6"
              >
                <span className="font-mono text-[0.6875rem] text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
                <div className="relative mx-auto my-6 aspect-square w-[min(9rem,70%)]">
                  {/* Halo de lumière derrière le globe, révélé au survol. */}
                  <div
                    aria-hidden
                    className="absolute -inset-6 rounded-full bg-[radial-gradient(circle,hsl(var(--foreground)/0.12),transparent_65%)] opacity-0 transition-opacity duration-700 group-hover:opacity-100"
                  />
                  <Globe
                    slug={p.slug}
                    duree={50 + i * 5}
                    className="relative h-full w-full transition-transform duration-700 ease-sortie group-hover:scale-[1.06]"
                  />
                </div>
                <span className="mt-auto block font-display font-bold tracking-tight text-3xl leading-none">{p.nom}</span>
                <span className="mt-2 block text-xs text-muted-foreground">{TYPE_LABEL[p.type]}</span>
                <span className="mt-3 block border-t border-hairline pt-3 font-mono text-xs text-muted-foreground">
                  {p.chiffres.distanceSoleil !== null
                    ? `${formatNumber((p.chiffres.distanceSoleil * 1e6) / 149_597_870.7, 2)} UA du Soleil`
                    : `${formatNumber(p.chiffres.demiGrandAxeUA ?? NaN, 2)} UA du Soleil`}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
      <ComparaisonTailles />
      <PageSources ids={["nasa-factsheet", "solar-system-scope"]} />
      <SuiteParcours actuel="/planetes" />
    </PageShell>
  )
}

/** Les dix corps côte à côte, avec leurs diamètres réels à la même échelle (fiches NASA). */
function ComparaisonTailles() {
  const corps = PLANETS.filter((p) => p.chiffres.diametre !== null)
  const max = Math.max(...corps.map((p) => p.chiffres.diametre as number))
  const MAX_PX = 220
  return (
    <section aria-labelledby="tailles-titre" className="mt-20">
      <p className="eyebrow mb-4">À la même échelle</p>
      <h2 id="tailles-titre" className="text-h2">
        Les tailles réelles, côte à côte
      </h2>
      <p className="measure mt-4 text-muted-foreground">
        Chaque globe est dessiné à partir du diamètre de la fiche NASA, sans exagération : Jupiter mesure environ 11 fois la Terre, et Pluton
        n&apos;est presque qu&apos;un point. Cérès n&apos;y figure pas : la fiche donne ses trois dimensions (965 × 961 × 891 km), pas un
        diamètre unique.
      </p>
      <div className="defilement-x relative mt-10 overflow-x-auto rounded-carte border border-hairline bg-[hsl(232_40%_4%)]">
        <ul className="mx-auto flex w-max items-end gap-6 px-8 pb-6 pt-10">
          {corps.map((p) => {
            const d = Math.max(2, ((p.chiffres.diametre as number) / max) * MAX_PX)
            return (
              <li key={p.slug} className="flex flex-col items-center gap-3">
                <Globe slug={p.slug} duree={90} className="shrink-0" taille={d} />
                <span className="sr-only">
                  {p.nom} : {formatNumber(p.chiffres.diametre as number, 0)} km de diamètre
                </span>
                <span aria-hidden className="text-center">
                  <span className="block font-display text-sm font-bold">{p.nom}</span>
                  <span className="block font-mono text-[0.6875rem] text-muted-foreground">
                    {formatNumber(p.chiffres.diametre as number, 0)} km
                  </span>
                </span>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
