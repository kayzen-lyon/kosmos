import type { Metadata } from "next"
import Link from "next/link"
import { breadcrumbLd, pageMeta } from "@/lib/seo"
import { JsonLd } from "@/components/site/json-ld"
import { PageHeader, PageShell } from "@/components/site/page-shell"
import { PageSources } from "@/components/site/page-sources"
import { SuiteParcours } from "@/components/site/suite-parcours"
import { ExplorateurLune } from "@/components/lune/explorateur-lune"
import { donneesLune } from "@/lib/lune-donnees"

export const metadata: Metadata = pageMeta({
  title: "La Lune en ce moment",
  description:
    "La Lune telle qu'elle est maintenant au-dessus de ta ville : phase, éclairage réel, libration, distance, lever et coucher, calculés avec l'IMCCE et l'USNO, pour n'importe quelle date.",
  path: "/lune",
})

export const revalidate = 900

const SOUS_PAGES = [
  { href: "/lune/calendrier", titre: "Calendrier des phases", texte: "Chaque jour du mois, les phases à la minute, les super-lunes et les éclipses à venir." },
  { href: "/lune/carte", titre: "Atlas de la Lune", texte: "Un globe à tourner : mers, grands cratères, montagnes, face cachée et sites d'alunissage." },
]

export default async function LunePage() {
  // Arrondi au quart d'heure : la page est régénérée toutes les 15 minutes.
  const maintenant = new Date(Math.floor(Date.now() / 900_000) * 900_000)
  const donnees = await donneesLune(maintenant)

  return (
    <PageShell wide>
      <JsonLd data={breadcrumbLd([{ nom: "La Lune", path: "/lune" }])} />
      <PageHeader surtitre="Notre satellite" titre="La Lune en ce moment">
        La Lune telle qu&apos;elle se présente au-dessus de ta ville (Lyon si tu n&apos;en choisis pas d&apos;autre) : sa phase, mais aussi son léger balancement (la libration), son
        inclinaison et sa distance, calculés par l&apos;Institut de mécanique céleste de Paris. Change la date pour la voir à n&apos;importe
        quel moment, entre 1900 et 2100.
      </PageHeader>

      {donnees ? (
        <ExplorateurLune initial={donnees} />
      ) : (
        <p role="status" className="encadre">
          Ces données ne sont pas disponibles pour le moment (le service de l&apos;IMCCE ne répond pas). Réessaie un peu plus tard.
        </p>
      )}

      <section aria-labelledby="comprendre" className="mt-20 grid gap-10 md:grid-cols-3">
        <h2 id="comprendre" className="sr-only">
          Comprendre ce qu&apos;on voit
        </h2>
        <div>
          <h3 className="font-display text-lg font-semibold">Pourquoi des phases ?</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            La Lune ne brille pas : elle renvoie la lumière du Soleil. Selon sa place autour de la Terre, nous voyons une part plus ou
            moins grande de sa moitié éclairée. Un cycle complet dure 29,5 jours en moyenne.
          </p>
        </div>
        <div>
          <h3 className="font-display text-lg font-semibold">La libration</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            La Lune nous montre presque toujours la même face, mais son orbite est elliptique et inclinée : elle semble se balancer. Au
            fil des mois, on aperçoit ainsi 59 % de sa surface, et non 50 %.
          </p>
        </div>
        <div>
          <h3 className="font-display text-lg font-semibold">La lumière cendrée</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Autour de la nouvelle lune, la partie sombre reste faiblement visible : c&apos;est la lumière du Soleil renvoyée par la Terre.
            Le rendu ci-dessus en tient compte, de façon simplifiée.
          </p>
        </div>
      </section>

      <nav aria-label="Autres pages sur la Lune" className="mt-16 grid gap-4 sm:grid-cols-2">
        {SOUS_PAGES.map((p) => (
          <Link key={p.href} href={p.href} className="panel-lien p-6">
            <span className="font-display text-xl font-semibold">{p.titre} →</span>
            <span className="mt-2 block text-sm text-muted-foreground">{p.texte}</span>
          </Link>
        ))}
      </nav>

      <SuiteParcours actuel="/lune" />

      <PageSources
        ids={["imcce-miriade", "usno", "solar-system-scope"]}
        note="Position, éclairage, libration et distance : IMCCE (théorie INPOP). Lever, coucher et dates des phases : USNO. Le rendu applique la loi de réflexion de Lommel-Seeliger à la texture de la Lune de Solar System Scope."
      />
    </PageShell>
  )
}
