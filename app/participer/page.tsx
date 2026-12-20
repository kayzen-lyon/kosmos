import type { Metadata } from "next"
import { breadcrumbLd, pageMeta } from "@/lib/seo"
import { JsonLd } from "@/components/site/json-ld"
import { PageHeader, PageShell } from "@/components/site/page-shell"
import { PageSources } from "@/components/site/page-sources"

export const metadata: Metadata = pageMeta({
  title: "Participer à la recherche",
  description:
    "Aider les astronomes depuis chez soi : classer des galaxies, chercher des exoplanètes, signaler un bolide, mesurer la pollution lumineuse. Des projets gratuits et ouverts à tous.",
  path: "/participer",
})

type Projet = { nom: string; url: string; qui: string; texte: string; langue: string }

const GROUPES: { titre: string; intro: string; projets: Projet[] }[] = [
  {
    titre: "Depuis ton ordinateur",
    intro: "Des millions d'images attendent un regard humain. Il suffit d'un navigateur : un tutoriel explique tout au début.",
    projets: [
      {
        nom: "Galaxy Zoo",
        url: "https://www.zooniverse.org/projects/zookeeper/galaxy-zoo",
        qui: "Zooniverse",
        texte: "Décrire la forme de galaxies photographiées par de grands télescopes : spirale, elliptique, en collision… Tes réponses servent à des articles scientifiques.",
        langue: "En anglais, très simple",
      },
      {
        nom: "Planet Hunters TESS",
        url: "https://www.zooniverse.org/projects/nora-dot-eisner/planet-hunters-tess",
        qui: "Zooniverse",
        texte: "Repérer les petites baisses de lumière d'une étoile quand une planète passe devant. Des volontaires y ont déjà trouvé des planètes inconnues.",
        langue: "En anglais",
      },
      {
        nom: "Backyard Worlds",
        url: "https://www.zooniverse.org/projects/marckuchner/backyard-worlds-planet-9",
        qui: "Zooniverse",
        texte: "Chercher des naines brunes et peut-être une planète lointaine en comparant des images du ciel prises à des années d'écart.",
        langue: "En anglais",
      },
      {
        nom: "Tous les projets en français",
        url: "https://www.zooniverse.org/projects?language=fr",
        qui: "Zooniverse",
        texte: "La liste des projets Zooniverse traduits en français, en astronomie et dans d'autres sciences.",
        langue: "En français",
      },
    ],
  },
  {
    titre: "Sous le ciel",
    intro: "Ce que tu vois de tes yeux peut compter : une boule de feu, la qualité de ton ciel, l'éclat d'une étoile.",
    projets: [
      {
        nom: "Vigie-Ciel : signaler un bolide",
        url: "https://www.vigie-ciel.org",
        qui: "Muséum national d'Histoire naturelle et réseau FRIPON",
        texte: "Tu as vu une boule de feu traverser le ciel ? Note l'heure, la direction et la durée, puis remplis le formulaire. Les témoignages aident à retrouver d'éventuelles météorites tombées en France.",
        langue: "En français",
      },
      {
        nom: "FRIPON",
        url: "https://www.fripon.org",
        qui: "Réseau de caméras FRIPON",
        texte: "Le réseau de caméras qui surveille le ciel de France et d'Europe toutes les nuits pour calculer la trajectoire des bolides.",
        langue: "En français",
      },
      {
        nom: "Signaler un bolide à l'IMO",
        url: "https://fireball.imo.net",
        qui: "International Meteor Organization",
        texte: "Le formulaire international, utile si tu observes depuis un autre pays.",
        langue: "Plusieurs langues",
      },
      {
        nom: "Globe at Night",
        url: "https://www.globeatnight.org",
        qui: "NOIRLab (NSF)",
        texte: "Compter les étoiles d'une constellation pour mesurer la pollution lumineuse de ton quartier. Quelques minutes par nuit, pendant les campagnes mensuelles.",
        langue: "Plusieurs langues, dont le français",
      },
      {
        nom: "AAVSO : étoiles variables",
        url: "https://www.aavso.org",
        qui: "American Association of Variable Star Observers",
        texte: "Envoyer tes estimations d'éclat d'étoiles variables, comme Algol ou Mira. Elles rejoignent une base de données utilisée par les chercheurs depuis 1911.",
        langue: "En anglais",
      },
    ],
  },
]

export default function ParticiperPage() {
  return (
    <PageShell>
      <JsonLd data={breadcrumbLd([{ nom: "Participer", path: "/participer" }])} />
      <PageHeader surtitre="Sciences participatives" titre="Participer à la recherche">
        Pas besoin d&apos;être astronome : des projets sérieux ont besoin de volontaires pour regarder des images, compter des étoiles ou
        raconter ce qu&apos;ils ont vu. Tous sont gratuits.
      </PageHeader>

      {GROUPES.map((g) => (
        <section key={g.titre} aria-labelledby={g.titre} className="mb-14">
          <h2 id={g.titre} className="text-h2 mb-2">
            {g.titre}
          </h2>
          <p className="measure mb-6 text-muted-foreground">{g.intro}</p>
          <ul className="grid gap-4 sm:grid-cols-2">
            {g.projets.map((p) => (
              <li key={p.url} className="panel flex flex-col p-6">
                <a href={p.url} target="_blank" rel="noopener noreferrer" className="lien font-display text-xl font-semibold">
                  {p.nom} ↗
                </a>
                <p className="mt-1 font-mono text-xs text-muted-foreground">
                  {p.qui} · {p.langue}
                </p>
                <p className="mt-3 text-sm leading-relaxed">{p.texte}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <PageSources ids={["zooniverse", "fripon-vigie-ciel"]} note="Liens vérifiés le 20 décembre 2026. Kosmos n'est lié à aucun de ces projets." />
    </PageShell>
  )
}
