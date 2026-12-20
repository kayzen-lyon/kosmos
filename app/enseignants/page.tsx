import type { Metadata } from "next"
import Link from "next/link"
import { breadcrumbLd, pageMeta } from "@/lib/seo"
import { JsonLd } from "@/components/site/json-ld"
import { PageHeader, PageShell } from "@/components/site/page-shell"
import { PageSources } from "@/components/site/page-sources"
import { FICHES, NOM_NIVEAU, type Niveau } from "@/lib/enseignants"

export const metadata: Metadata = pageMeta({
  title: "Espace enseignants",
  description:
    "Des activités d'astronomie prêtes à l'emploi pour le cycle 3, le collège et le lycée, avec questions, corrigés et fiches à imprimer, en lien avec les programmes.",
  path: "/enseignants",
})

const NIVEAUX: Niveau[] = ["cycle-3", "cycle-4", "lycee"]

export default function EnseignantsPage() {
  return (
    <PageShell>
      <JsonLd data={breadcrumbLd([{ nom: "Espace enseignants", path: "/enseignants" }])} />
      <PageHeader surtitre="Apprendre et transmettre" titre="Espace enseignants">
        Des activités courtes qui s&apos;appuient sur les pages de Kosmos, avec leurs questions et leur corrigé. Chaque fiche s&apos;imprime en
        version élève, avec des lignes pour répondre, ou avec le corrigé. Gratuit, sans compte et sans publicité.
      </PageHeader>

      {NIVEAUX.map((n) => (
        <section key={n} aria-labelledby={n} className="mb-14">
          <h2 id={n} className="text-h2 mb-6">
            {NOM_NIVEAU[n]}
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {FICHES.filter((f) => f.niveau === n).map((f) => (
              <li key={f.slug}>
                <Link href={`/enseignants/${f.slug}`} className="panel-lien block h-full p-6">
                  <span className="font-display text-xl font-semibold">{f.titre} →</span>
                  <span className="mt-2 block text-sm text-muted-foreground">{f.resume}</span>
                  <span className="mt-3 block font-mono text-xs text-muted-foreground">{f.duree}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section aria-labelledby="usage" className="encadre">
        <h2 id="usage" className="font-display text-lg font-semibold">
          Bon à savoir
        </h2>
        <p className="mt-2 text-sm leading-relaxed">
          Les liens avec les programmes sont donnés à titre indicatif : vérifie la version en vigueur sur Eduscol. Les fiches peuvent être
          copiées, modifiées et distribuées librement en classe.
        </p>
      </section>

      <PageSources ids={["eduscol-programmes"]} />
    </PageShell>
  )
}
