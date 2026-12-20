import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { breadcrumbLd, pageMeta } from "@/lib/seo"
import { JsonLd } from "@/components/site/json-ld"
import { PageHeader, PageShell } from "@/components/site/page-shell"
import { PageSources } from "@/components/site/page-sources"
import { BoutonsImpression } from "@/components/enseignants/boutons-impression"
import { ficheEnseignant, FICHES, NOM_NIVEAU } from "@/lib/enseignants"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () => FICHES.map((f) => ({ slug: f.slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const f = ficheEnseignant((await params).slug)
  if (!f) return {}
  return pageMeta({ title: `${f.titre} — fiche ${NOM_NIVEAU[f.niveau]}`, description: f.resume, path: `/enseignants/${f.slug}` })
}

export default async function FichePage({ params }: Props) {
  const f = ficheEnseignant((await params).slug)
  if (!f) notFound()

  return (
    <PageShell>
      <JsonLd
        data={breadcrumbLd([
          { nom: "Espace enseignants", path: "/enseignants" },
          { nom: f.titre, path: `/enseignants/${f.slug}` },
        ])}
      />
      <PageHeader surtitre={NOM_NIVEAU[f.niveau]} titre={f.titre}>
        {f.resume}
      </PageHeader>

      <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
        <BoutonsImpression />
        <Link href="/enseignants" className="lien sans-impression text-sm">
          Toutes les fiches
        </Link>
      </div>

      <dl className="mb-10 grid gap-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="eyebrow mb-1">Programme</dt>
          <dd>{f.programme}</dd>
        </div>
        <div>
          <dt className="eyebrow mb-1">Durée</dt>
          <dd>{f.duree}</dd>
        </div>
        <div>
          <dt className="eyebrow mb-1">Matériel</dt>
          <dd>
            <ul className="list-disc pl-5">
              {f.materiel.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </dd>
        </div>
        <div>
          <dt className="eyebrow mb-1">Pages de Kosmos utilisées</dt>
          <dd>
            <ul className="list-disc pl-5">
              {f.pages.map((p) => (
                <li key={p.href}>
                  <Link href={p.href} className="lien">
                    {p.titre}
                  </Link>{" "}
                  <span className="seulement-impression">(kosmos.kayzen-lyon.com{p.href})</span>
                </li>
              ))}
            </ul>
          </dd>
        </div>
      </dl>

      <section aria-labelledby="objectifs" className="mb-10">
        <h2 id="objectifs" className="mb-3 font-display text-xl font-semibold">
          Objectifs
        </h2>
        <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed">
          {f.objectifs.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="deroule" className="mb-10">
        <h2 id="deroule" className="mb-3 font-display text-xl font-semibold">
          Déroulé
        </h2>
        <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed">
          {f.deroule.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="questions" className="mb-10">
        <h2 id="questions" className="mb-3 font-display text-xl font-semibold">
          Questions
        </h2>
        <ol className="list-decimal space-y-4 pl-5 text-sm leading-relaxed">
          {f.questions.map((q) => (
            <li key={q.question}>
              {q.question}
              <span aria-hidden className="lignes-reponse" />
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="corrige" className="corrige panel mb-10 p-6">
        <h2 id="corrige" className="mb-3 font-display text-xl font-semibold">
          Corrigé
        </h2>
        <ol className="list-decimal space-y-3 pl-5 text-sm leading-relaxed">
          {f.questions.map((q) => (
            <li key={q.question}>{q.reponse}</li>
          ))}
        </ol>
        {f.plusLoin && (
          <p className="mt-4 text-sm text-muted-foreground">
            <strong className="text-foreground">Pour aller plus loin : </strong>
            {f.plusLoin}
          </p>
        )}
      </section>

      <PageSources
        ids={["eduscol-programmes"]}
        note="Lien avec le programme donné à titre indicatif : vérifie la version en vigueur. Les valeurs numériques du corrigé viennent des pages de Kosmos citées, elles-mêmes sourcées."
      />
    </PageShell>
  )
}
