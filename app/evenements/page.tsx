import type { Metadata } from "next"
import { breadcrumbLd, pageMeta } from "@/lib/seo"
import { JsonLd } from "@/components/site/json-ld"
import { PageHeader, PageShell } from "@/components/site/page-shell"
import { PageSources } from "@/components/site/page-sources"
import { ListeEvenements } from "@/components/evenements/liste-evenements"
import { evenements } from "@/lib/evenements"

export const metadata: Metadata = pageMeta({
  title: "Calendrier du ciel",
  description:
    "Tous les rendez-vous du ciel des 12 prochains mois : éclipses, étoiles filantes, oppositions des planètes, rapprochements de la Lune et des planètes, saisons. À ajouter à ton agenda.",
  path: "/evenements",
})

export const revalidate = 86400

const PARIS = "Europe/Paris"

export default function EvenementsPage() {
  const debut = new Date()
  debut.setUTCHours(0, 0, 0, 0)
  const fin = new Date(debut.getTime() + 365 * 86400000)
  const liste = evenements(debut, fin)
  // Les éclipses visibles passent avant tout le reste, puis les autres temps forts dans l'ordre des dates.
  const forts = liste.filter((e) => e.importance === 3)
  const phares = [...forts.filter((e) => e.categorie === "eclipse"), ...forts.filter((e) => e.categorie !== "eclipse")]
    .slice(0, 4)
    .sort((a, b) => a.date.localeCompare(b.date))

  return (
    <PageShell wide>
      <JsonLd data={breadcrumbLd([{ nom: "Calendrier du ciel", path: "/evenements" }])} />
      <PageHeader surtitre="Les 12 prochains mois" titre="Calendrier du ciel">
        Éclipses, pluies d&apos;étoiles filantes, planètes au plus brillant, rapprochements avec la Lune : tous les rendez-vous du ciel,
        calculés pour Lyon (les heures et la visibilité changent très peu ailleurs en France). Les heures sont celles de Paris.
      </PageHeader>

      {phares.length > 0 && (
        <section aria-labelledby="phares" className="mb-16">
          <h2 id="phares" className="eyebrow mb-4">
            À ne pas manquer
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {phares.map((e) => (
              <li key={e.id} className="panel p-5">
                <p className="font-mono text-xs text-muted-foreground">
                  {new Date(e.date).toLocaleDateString("fr-FR", { timeZone: PARIS, weekday: "long", day: "numeric", month: "long" })}
                </p>
                <p className="mt-2 font-display text-lg font-semibold leading-snug">{e.titre}</p>
                <p className="mt-2 line-clamp-4 text-sm text-muted-foreground">{e.texte}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mb-10 flex flex-wrap items-center gap-4">
        <a href="/kosmos-ciel.ics" download className="btn-action">
          Ajouter à mon agenda
        </a>
        <p className="text-sm text-muted-foreground">
          Fichier .ics des événements importants des 12 prochains mois, pour Google Agenda, Apple Calendrier ou Outlook.
        </p>
      </div>

      <section aria-labelledby="tous">
        <h2 id="tous" className="sr-only">
          Tous les événements
        </h2>
        <ListeEvenements evenements={liste} />
      </section>

      <section aria-labelledby="conseils" className="mt-20 grid gap-8 md:grid-cols-3">
        <h2 id="conseils" className="sr-only">
          Conseils d&apos;observation
        </h2>
        <div>
          <h3 className="font-display text-lg font-semibold">Les étoiles filantes</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Pas besoin d&apos;instrument : allonge-toi loin des lumières, laisse tes yeux s&apos;habituer au noir 20 minutes et regarde une
            large portion du ciel, pas seulement le radiant. Les chiffres annoncés valent pour un ciel parfait, radiant au zénith.
          </p>
        </div>
        <div>
          <h3 className="font-display text-lg font-semibold">Les rapprochements</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Les astres ne se touchent pas : ils sont simplement alignés vus de la Terre. Le plus beau moment est souvent le soir ou le
            matin, quand le ciel est encore un peu clair.
          </p>
        </div>
        <div>
          <h3 className="font-display text-lg font-semibold">Les éclipses de Soleil</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Seules des lunettes d&apos;éclipse conformes à la norme ISO 12312-2 protègent les yeux. Des lunettes de soleil, même très
            sombres, ne suffisent pas.
          </p>
        </div>
      </section>

      <PageSources
        ids={["astronomy-engine", "imo-essaims", "nasa-eclipses"]}
        note="Tout est calculé avec astronomy-engine, recalculé chaque jour. Dates des étoiles filantes : longitude du Soleil au maximum et taux horaires (ZHR) de l'IMO."
      />
    </PageShell>
  )
}
