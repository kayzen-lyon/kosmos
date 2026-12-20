import Link from "next/link"
import { breadcrumbLd } from "@/lib/seo"
import { JsonLd } from "@/components/site/json-ld"
import { PageHeader, PageShell } from "@/components/site/page-shell"
import { PageSources } from "@/components/site/page-sources"
import { fichesConstellations, MOIS } from "@/lib/constellations"
import { cleMois, decalerMois, evenementsDuMois, moisCourant, planetesDuMois, PREMIER_MOIS, type PlaneteDuMois } from "@/lib/ciel-du-mois"
import { formatNumber } from "@/lib/units"

const PARIS = "Europe/Paris"
/** « mardi 1er décembre » : le premier du mois s'écrit avec « er ». */
const jour = (iso: string) =>
  new Date(iso).toLocaleDateString("fr-FR", { timeZone: PARIS, weekday: "long", day: "numeric", month: "long" }).replace(/ 1 /, " 1er ")
/** Heure de Paris arrondie au quart d'heure : « 7 h 15 ». */
const heure = (d: Date) =>
  new Date(Math.round(d.getTime() / 900_000) * 900_000)
    .toLocaleTimeString("fr-FR", { timeZone: PARIS, hour: "2-digit", minute: "2-digit" })
    .replace(":", " h ")
    .replace(/^0/, "")
const versLe = (dir: string) => (/^[eo]/.test(dir) ? `vers l'${dir}` : `vers le ${dir}`)
/** « de décembre », « d'avril » : le nom du mois après « Le ciel ». */
export const deMois = (mois: number) => (/^[aeiou]/.test(MOIS[mois - 1]) ? `d'${MOIS[mois - 1]}` : `de ${MOIS[mois - 1]}`)
export const titreMois = (annee: number, mois: number) => `Le ciel ${deMois(mois)} ${annee}`

function textePlanete(p: PlaneteDuMois): string {
  if (p.moment === "invisible" || !p.date || p.hauteur === null || !p.direction)
    return p.elongation < 12 ? "Invisible : trop près du Soleil dans le ciel." : "Difficile à voir ce mois-ci : trop basse sur l'horizon."
  const ou = `${versLe(p.direction)}, à ${formatNumber(p.hauteur, 0)}° au-dessus de l'horizon`
  const bas = p.hauteur < 10 ? " Basse : il faut un horizon bien dégagé." : ""
  if (p.moment === "soir")
    return `Le soir : ${ou} vers ${heure(p.date)}.${p.coucher ? ` Se couche vers ${heure(p.coucher)}.` : ""}${bas}`
  if (p.moment === "matin")
    return p.lever
      ? `Se lève vers ${heure(p.lever)}, puis reste visible jusqu'à l'aube. Vers ${heure(p.date)} : ${ou}.${bas}`
      : `Le matin : ${ou} vers ${heure(p.date)}.${bas}`
  if (p.moment === "nuit") return `Toute la nuit : au milieu de la nuit, ${ou}.${bas}`
  return `En milieu de nuit : ${ou} vers ${heure(p.date)}.${bas}`
}

/** Page « Le ciel du mois » : planètes, Lune, rendez-vous et constellations d'un mois, avec les archives. */
export function CielDuMois({ annee, mois, path }: { annee: number; mois: number; path: string }) {
  const titre = titreMois(annee, mois)
  const liste = evenementsDuMois(annee, mois)
  const phases = liste.filter((e) => e.categorie === "lune")
  const rendezVous = liste.filter((e) => e.categorie !== "lune")
  const forts = rendezVous.filter((e) => e.importance === 3)
  const planetes = planetesDuMois(annee, mois)
  const fiches = fichesConstellations()
  const nomConstellation = new Map(fiches.map((f) => [f.c.id, f.c.nom]))
  const constellations = fiches.filter((f) => f.moisMinuit === mois - 1 && f.visibilite !== "invisible")

  const courant = moisCourant()
  const t = (m: { annee: number; mois: number }) => m.annee * 12 + m.mois
  const dernier = decalerMois(courant.annee, courant.mois, 12)
  const existe = (m: { annee: number; mois: number }) => t(m) >= t(PREMIER_MOIS) && t(m) <= t(dernier)
  const precedent = decalerMois(annee, mois, -1)
  const suivant = decalerMois(annee, mois, 1)
  const lien = (m: { annee: number; mois: number }) =>
    m.annee === courant.annee && m.mois === courant.mois ? "/ciel-du-mois" : `/ciel-du-mois/${cleMois(m.annee, m.mois)}`

  return (
    <PageShell wide>
      <JsonLd
        data={breadcrumbLd([
          { nom: "Le ciel du mois", path: "/ciel-du-mois" },
          ...(path === "/ciel-du-mois" ? [] : [{ nom: titre, path }]),
        ])}
      />
      <PageHeader surtitre="Le ciel du mois" titre={titre}>
        Les planètes à chercher, les phases de la Lune, les étoiles filantes et les rapprochements {deMois(mois)} {annee}, mois après mois.
        Calculé pour Lyon, valable pour toute la France à quelques minutes près. Heures de Paris.
      </PageHeader>

      <nav aria-label="Mois précédent et suivant" className="-mt-4 mb-12 flex flex-wrap justify-between gap-3">
        {existe(precedent) ? (
          <Link href={lien(precedent)} className="btn-outil">
            ← {MOIS[precedent.mois - 1]} {precedent.annee}
          </Link>
        ) : (
          <span />
        )}
        {existe(suivant) && (
          <Link href={lien(suivant)} className="btn-outil">
            {MOIS[suivant.mois - 1]} {suivant.annee} →
          </Link>
        )}
      </nav>

      {forts.length > 0 && (
        <section aria-labelledby="phares" className="mb-16">
          <h2 id="phares" className="eyebrow mb-4">
            À ne pas manquer
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {forts.map((e) => (
              <li key={e.id} className="panel p-5">
                <p className="font-mono text-xs text-muted-foreground">{jour(e.date)}</p>
                <p className="mt-2 font-display text-lg font-semibold leading-snug">{e.titre}</p>
                <p className="mt-2 text-sm text-muted-foreground">{e.texte}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="planetes" className="mb-16">
        <h2 id="planetes" className="text-h2 mb-2">
          Les planètes
        </h2>
        <p className="measure mb-6 text-sm text-muted-foreground">
          Situation au milieu du mois, une heure après le coucher du Soleil ou une heure avant son lever. Elles bougent lentement :
          la description vaut pour tout le mois, sauf pour Mercure, plus rapide.
        </p>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {planetes.map((p) => (
            <li key={p.nom} className={`panel p-5 ${p.moment === "invisible" ? "opacity-70" : ""}`}>
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-display text-lg font-semibold">{p.nom}</h3>
                <span className="font-mono text-xs text-muted-foreground">mag. {formatNumber(p.magnitude, 1)}</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-foreground/90">{textePlanete(p)}</p>
              <p className="mt-2 text-xs text-muted-foreground">Constellation : {nomConstellation.get(p.constellation) ?? p.constellation}</p>
            </li>
          ))}
        </ul>
        <p className="legende">Magnitude : plus elle est petite, plus la planète est brillante.</p>
      </section>

      <div className="mb-16 grid gap-10 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
        <section aria-labelledby="lune">
          <h2 id="lune" className="text-h2 mb-6">
            La Lune
          </h2>
          <ul className="divide-y divide-[hsl(var(--hairline))] border-y border-hairline text-sm">
            {phases.map((e) => (
              <li key={e.id} className="flex justify-between gap-4 py-3">
                <span>{e.titre}</span>
                <span className="text-muted-foreground">{jour(e.date)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted-foreground">
            Les nuits autour de la nouvelle lune sont les plus noires. <Link href="/lune/calendrier" className="lien">Calendrier lunaire</Link>
          </p>
        </section>

        <section aria-labelledby="rendez-vous">
          <h2 id="rendez-vous" className="text-h2 mb-6">
            Tous les rendez-vous
          </h2>
          {rendezVous.length === 0 ? (
            <p className="text-sm text-muted-foreground">Pas d&apos;événement particulier ce mois-ci, en dehors des phases de la Lune.</p>
          ) : (
            <ul className="divide-y divide-[hsl(var(--hairline))] border-y border-hairline text-sm">
              {rendezVous.map((e) => (
                <li key={e.id} className="grid gap-1 py-3 sm:grid-cols-[11rem_1fr] sm:gap-4">
                  <span className="text-muted-foreground">{jour(e.date)}</span>
                  <span>
                    <strong className="font-semibold">{e.titre}</strong>
                    <span className="block text-muted-foreground">{e.texte}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {constellations.length > 0 && (
        <section aria-labelledby="constellations" className="mb-16">
          <h2 id="constellations" className="text-h2 mb-2">
            Les constellations du mois
          </h2>
          <p className="measure mb-6 text-sm text-muted-foreground">Celles qui passent au plus haut vers minuit {deMois(mois)}.</p>
          <ul className="flex flex-wrap gap-2">
            {constellations.map((f) => (
              <li key={f.slug}>
                <Link href={`/ciel/constellations/${f.slug}`} className="pastille">
                  {f.c.nom}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav aria-labelledby="archives" className="mb-16">
        <h2 id="archives" className="text-h2 mb-6">
          Archives {annee}
        </h2>
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
          {MOIS.map((nom, i) => {
            const m = { annee, mois: i + 1 }
            if (!existe(m)) return null
            const ici = m.mois === mois
            return (
              <li key={nom}>
                <Link
                  href={lien(m)}
                  aria-current={ici ? "page" : undefined}
                  className={`pastille w-full justify-center capitalize ${ici ? "bg-accent/15 text-foreground" : ""}`}
                >
                  {nom}
                </Link>
              </li>
            )
          })}
        </ul>
        <p className="mt-4 flex flex-wrap gap-4 text-sm">
          {existe({ annee: annee - 1, mois: 12 }) && (
            <Link href={lien({ annee: annee - 1, mois: 12 })} className="lien">
              ← Année {annee - 1}
            </Link>
          )}
          {existe({ annee: annee + 1, mois: 1 }) && (
            <Link href={lien({ annee: annee + 1, mois: 1 })} className="lien">
              Année {annee + 1} →
            </Link>
          )}
          <Link href="/evenements" className="lien">
            Calendrier des 12 prochains mois
          </Link>
          <Link href="/ce-soir" className="lien">
            Observer ce soir
          </Link>
        </p>
      </nav>

      <PageSources
        ids={["astronomy-engine", "imo-essaims", "d3-celestial"]}
        note="Positions, phases et rapprochements calculés avec astronomy-engine. Étoiles filantes : dates et taux horaires de l'IMO. Constellations : limites et figures de d3-celestial."
      />
    </PageShell>
  )
}
