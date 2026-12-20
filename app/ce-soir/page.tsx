import type { Metadata } from "next"
import Link from "next/link"
import { breadcrumbLd, pageMeta } from "@/lib/seo"
import { JsonLd } from "@/components/site/json-ld"
import { PageHeader, PageShell } from "@/components/site/page-shell"
import { PageSources } from "@/components/site/page-sources"
import { CeSoir } from "@/components/ce-soir/ce-soir"
import { codeConstellation, fichesConstellations } from "@/lib/constellations"
import { MessierFileSchema } from "@/lib/data-schemas"
import { evenements } from "@/lib/evenements"
import { readPublicData } from "@/lib/public-data"
import type { ObjetProfond } from "@/lib/ce-soir"
import { fetchCometes } from "@/lib/cometes"
import { formatNumber } from "@/lib/units"

export const metadata: Metadata = pageMeta({
  title: "Observer ce soir",
  description:
    "La nuit qui vient pour ta ville : prévision des nuages heure par heure, note d'observation, passages visibles de l'ISS et de Tiangong, et ce qu'on peut voir à l'œil nu, aux jumelles ou au télescope.",
  path: "/ce-soir",
})

export const revalidate = 3600

const PARIS = "Europe/Paris"

const BORTLE: [string, string, string][] = [
  ["1 à 2", "Ciel parfait (haute montagne, désert)", "La Voie lactée projette des ombres ; plus de 5 000 étoiles à l'œil nu."],
  ["3 à 4", "Campagne", "Voie lactée bien visible, galaxie d'Andromède à l'œil nu."],
  ["5 à 6", "Banlieue", "Voie lactée pâle ou invisible ; quelques centaines d'étoiles."],
  ["7 à 9", "Centre-ville", "Seules les étoiles brillantes, la Lune et les planètes restent visibles."],
]

export default async function CeSoirPage() {
  const slugDe = new Map(fichesConstellations().map((f) => [f.c.id, f.slug]))
  const profonds: ObjetProfond[] = readPublicData("messier.json", MessierFileSchema).objets.map((o) => {
    const slug = o.con ? slugDe.get(codeConstellation(o.con)) : undefined
    return { m: o.m, nom: o.nom, type: o.type, ra: o.ra, dec: o.dec, mag: o.mag, dimension: o.dimension, lien: slug ? `/ciel/constellations/${slug}` : null }
  })
  const debut = new Date()
  const semaine = evenements(debut, new Date(debut.getTime() + 7 * 86400000))
  // Nuit qui vient vue de Lyon : à quelques centaines de kilomètres près, la liste est la même partout en France.
  const cometes = await fetchCometes(debut, 45.76, 4.83)
  const accessibles = (cometes ?? []).filter((c) => c.magnitude <= 12)

  return (
    <PageShell wide>
      <JsonLd data={breadcrumbLd([{ nom: "Observer ce soir", path: "/ce-soir" }])} />
      <PageHeader surtitre="Préparer sa soirée" titre="Observer ce soir">
        Faut-il sortir ce soir ? La prévision des nuages heure par heure, la Lune, les passages de l&apos;ISS et la liste de ce qu&apos;on peut
        voir, selon ton instrument. Tout est calculé pour la ville choisie.
      </PageHeader>

      <CeSoir profonds={profonds} />

      <section aria-labelledby="cometes" className="mt-16">
        <h2 id="cometes" className="text-h2 mb-2">
          Comètes visibles
        </h2>
        <p className="measure mb-6 text-muted-foreground">
          Les comètes observables cette nuit depuis la France, à plus de 15° au-dessus de l&apos;horizon. Leur éclat est difficile à
          prévoir : une comète peut briller deux fois plus, ou moins, que prévu.
        </p>
        {!cometes ? (
          <p className="encadre">Le service du JPL de la NASA ne répond pas pour le moment. Réessaie un peu plus tard.</p>
        ) : accessibles.length === 0 ? (
          <p className="encadre">
            Aucune comète assez brillante pour un instrument d&apos;amateur cette nuit
            {cometes.length > 0
              ? ` : la plus brillante, ${cometes[0].nom}, est à la magnitude ${formatNumber(cometes[0].magnitude, 1)}, réservée aux grands télescopes et à la photographie.`
              : "."}
          </p>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {accessibles.map((c) => (
              <li key={c.nom} className="panel p-4">
                <p className="font-display font-semibold">{c.nom}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Magnitude {formatNumber(c.magnitude, 1)} :{" "}
                  {c.magnitude <= 5 ? "visible à l'œil nu loin des villes" : c.magnitude <= 8 ? "aux jumelles" : "au télescope"}. À{" "}
                  {formatNumber(c.distance * 149.6, 0)} millions de km de la Terre, observable {Math.floor(c.observable / 60)} h{" "}
                  {String(c.observable % 60).padStart(2, "0")} cette nuit.
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="semaine" className="mt-16">
        <h2 id="semaine" className="text-h2 mb-6">
          Cette semaine dans le ciel
        </h2>
        {semaine.length === 0 ? (
          <p className="text-muted-foreground">Rien de particulier cette semaine.</p>
        ) : (
          <ol className="divide-y divide-[hsl(var(--hairline))] border-y border-hairline">
            {semaine.map((e) => (
              <li key={e.id} className="grid grid-cols-[6.5rem_1fr] gap-4 py-3 text-sm sm:grid-cols-[9rem_1fr]">
                <time dateTime={e.date} className="font-mono text-xs leading-relaxed text-muted-foreground">
                  <span className="block font-semibold text-foreground first-letter:uppercase">
                    {new Date(e.date).toLocaleDateString("fr-FR", { timeZone: PARIS, weekday: "long", day: "numeric" })}
                  </span>
                  {new Date(e.date).toLocaleTimeString("fr-FR", { timeZone: PARIS, hour: "2-digit", minute: "2-digit" }).replace(":", " h ")}
                </time>
                <div>
                  <p className="font-medium">{e.titre}</p>
                  <p className="mt-0.5 text-muted-foreground">{e.texte}</p>
                </div>
              </li>
            ))}
          </ol>
        )}
        <p className="mt-4 text-sm">
          <Link href="/evenements" className="lien">
            Tout le calendrier des 12 mois
          </Link>
        </p>
      </section>

      <section aria-labelledby="bortle" className="mt-16">
        <h2 id="bortle" className="text-h2 mb-2">
          Ton ciel est-il assez noir ?
        </h2>
        <p className="measure mb-6 text-muted-foreground">
          L&apos;échelle de Bortle, de 1 à 9, mesure la pollution lumineuse. Elle compte souvent plus que l&apos;instrument : une galaxie facile en
          campagne devient invisible en ville. Laisse aussi 20 minutes à tes yeux pour s&apos;habituer au noir, et utilise le mode nuit rouge.
        </p>
        <div className="cadre-tableau">
          <table className="tableau">
            <caption className="sr-only">Échelle de Bortle simplifiée</caption>
            <thead>
              <tr>
                <th scope="col">Classe</th>
                <th scope="col">Lieu typique</th>
                <th scope="col">Ce qu&apos;on voit</th>
              </tr>
            </thead>
            <tbody>
              {BORTLE.map(([c, l, v]) => (
                <tr key={c}>
                  <th scope="row" className="text-left font-mono font-medium">
                    {c}
                  </th>
                  <td>{l}</td>
                  <td className="text-muted-foreground">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <PageSources
        ids={["open-meteo", "celestrak", "satellite-js", "astronomy-engine", "openngc", "jpl-sbwobs"]}
        note="Ta position est arrondie à environ 10 km avant d'être envoyée au service météo ; elle n'est jamais enregistrée. Passages calculés dans ton navigateur."
      />
    </PageShell>
  )
}
