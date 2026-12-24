import type { Metadata } from "next"
import Link from "next/link"
import { breadcrumbLd, pageMeta } from "@/lib/seo"
import { JsonLd } from "@/components/site/json-ld"
import { PageHeader, PageShell } from "@/components/site/page-shell"

export const metadata: Metadata = pageMeta({
  title: "Mentions légales",
  description: "Éditeur, directeur de la publication et hébergeur de Kosmos, l'atlas éducatif de l'Univers édité par KAYZEN.",
  path: "/mentions-legales",
})

/** Identité reprise des mentions légales de www.kayzen-lyon.com. */
const EDITEUR: [string, string][] = [
  ["Éditeur", "Tarek BELHADJ, entrepreneur individuel, sous le nom commercial KAYZEN"],
  ["Siège", "6 rue Pierre Termier, 69009 Lyon, France"],
  ["SIRET", "493 857 262 00098"],
  ["TVA", "TVA non applicable, art. L. 233-3 du CIBS"],
  ["Téléphone", "+33 4 87 77 68 61"],
  ["Courriel", "contact@kayzen-lyon.fr"],
  ["Directeur de la publication", "Tarek BELHADJ"],
]

const HEBERGEUR: [string, string][] = [
  ["Hébergeur", "Vercel Inc."],
  ["Adresse", "440 N Barranca Ave #4133, Covina, CA 91723, États-Unis"],
  ["Site", "vercel.com"],
]

function Fiche({ lignes }: { lignes: [string, string][] }) {
  return (
    <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[14rem_1fr]">
      {lignes.map(([nom, valeur]) => (
        <div key={nom} className="contents">
          <dt className="text-sm text-muted-foreground">{nom}</dt>
          <dd>{valeur}</dd>
        </div>
      ))}
    </dl>
  )
}

export default function MentionsLegalesPage() {
  return (
    <PageShell>
      <JsonLd data={breadcrumbLd([{ nom: "Mentions légales", path: "/mentions-legales" }])} />
      <PageHeader surtitre="Informations légales" titre="Mentions légales" />

      <section aria-labelledby="editeur" className="mb-12">
        <h2 id="editeur" className="text-h2 mb-5">Éditeur</h2>
        <Fiche lignes={EDITEUR} />
      </section>

      <section aria-labelledby="hebergeur" className="mb-12">
        <h2 id="hebergeur" className="text-h2 mb-5">Hébergeur</h2>
        <Fiche lignes={HEBERGEUR} />
      </section>

      <section aria-labelledby="contenus" className="mb-12">
        <h2 id="contenus" className="text-h2 mb-5">Contenus et données</h2>
        <p className="measure">
          Le code source de Kosmos est publié sous licence MIT. Les données et les images appartiennent à leurs auteurs : chaque licence est
          indiquée sur la page <Link href="/sources" className="lien">Sources</Link>. Le traitement des données personnelles est décrit sur la
          page <Link href="/confidentialite" className="lien">Confidentialité</Link>.
        </p>
      </section>
    </PageShell>
  )
}
