import type { Metadata } from "next"
import { etape } from "@/lib/nav"
import { breadcrumbLd, pageMeta } from "@/lib/seo"
import { JsonLd } from "@/components/site/json-ld"
import { SuiteParcours } from "@/components/site/suite-parcours"
import { PageHeader, PageShell } from "@/components/site/page-shell"
import { PageSources } from "@/components/site/page-sources"
import { SCALES } from "@/lib/scales"
import { getSource } from "@/lib/sources"
import { formatNumber, toSuperscript } from "@/lib/units"

export const metadata: Metadata = pageMeta({
  title: "Les échelles de l'Univers",
  description:
    "De la Terre à l'Univers observable, par puissances de dix : chaque étape avec sa taille et sa source.",
  path: "/echelles",
})

export default function EchellesPage() {
  const exps = SCALES.map((s) => Math.log10(s.tailleMetres))
  const min = Math.floor(Math.min(...exps))
  const max = Math.ceil(Math.max(...exps))
  const ids = [...new Set(SCALES.map((s) => s.source))]

  return (
    <PageShell>
      <JsonLd data={breadcrumbLd([{ nom: "Échelles", path: "/echelles" }])} />
      <PageHeader surtitre={etape("/echelles")} titre="Les échelles de l'Univers">
        Chaque marche multiplie la taille. Pour garder tout sur une seule page, on compte en <strong>puissances de dix</strong> : 10
        {toSuperscript(3)} = 1 000, 10{toSuperscript(6)} = 1 million. Gagner un exposant, c&apos;est être dix fois plus grand.
      </PageHeader>

      <ol className="relative space-y-5 pl-10 before:absolute before:bottom-4 before:left-[0.6875rem] before:top-4 before:w-px before:bg-gradient-to-b before:from-accent/70 before:via-foreground/20 before:to-transparent sm:pl-14 sm:before:left-[1.1875rem]">
        {SCALES.map((s, i) => {
          const e = exps[i]
          const ratio = i > 0 ? s.tailleMetres / SCALES[i - 1].tailleMetres : null
          const src = getSource(s.source)
          return (
            <li key={s.id} id={s.id} className="relative">
              {/* Repère de la frise : le point grossit avec l'exposant. */}
              <span
                aria-hidden
                className="absolute -left-10 top-7 flex h-6 w-6 items-center justify-center sm:-left-14 sm:h-10 sm:w-10"
              >
                <span
                  className="rounded-full bg-accent shadow-[0_0_16px_hsl(var(--accent)/0.7)]"
                  style={{ width: `${30 + ((e - min) / (max - min)) * 70}%`, height: `${30 + ((e - min) / (max - min)) * 70}%`, opacity: 0.35 + ((e - min) / (max - min)) * 0.65 }}
                />
              </span>
              <article className="panel p-6 sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
                  <div>
                    <p className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground">
                      Marche {String(i + 1).padStart(2, "0")}
                    </p>
                    <h2 className="mt-1 text-[2rem]">{s.titre}</h2>
                  </div>
                  <p className="font-display font-bold tracking-tight text-4xl tabular-nums text-accent">
                    10{toSuperscript(Math.round(e))}
                    <span className="ml-1 font-mono text-sm text-muted-foreground">m</span>
                  </p>
                </div>
                <p className="mt-2 text-sm font-medium">{s.tailleTexte}</p>
                <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-foreground/10" aria-hidden>
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-accent/60 to-accent"
                    style={{ width: `${Math.max(2, ((e - min) / (max - min)) * 100)}%` }}
                  />
                </div>
                <p className="measure mt-4 leading-relaxed text-muted-foreground">{s.description}</p>
                <p className="mt-4 border-t border-hairline pt-3 text-xs text-muted-foreground">
                  {ratio !== null && ratio >= 1 && (
                    <>
                      <span className="font-mono text-foreground">× {formatNumber(ratio, ratio < 10 ? 1 : 0)}</span> par rapport à l&apos;étape
                      précédente ·{" "}
                    </>
                  )}
                  Source :{" "}
                  <a href={src.url} className="lien" rel="noopener noreferrer" target="_blank">
                    {src.titre}
                  </a>
                </p>
              </article>
            </li>
          )
        })}
      </ol>
      <p className="legende">
        La barre et le point sont logarithmiques : ils avancent d&apos;un même pas chaque fois que la taille est multipliée par dix.
      </p>

      <PageSources ids={ids} />
      <SuiteParcours actuel="/echelles" />
    </PageShell>
  )
}
