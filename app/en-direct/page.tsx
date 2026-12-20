import type { Metadata } from "next"
import { breadcrumbLd, pageMeta } from "@/lib/seo"
import { JsonLd } from "@/components/site/json-ld"
import { PageHeader, PageShell } from "@/components/site/page-shell"
import { PageSources } from "@/components/site/page-sources"
import { CarteStations } from "@/components/en-direct/carte-stations"
import { CompteARebours } from "@/components/en-direct/compte-a-rebours"
import { GraphiqueKp } from "@/components/en-direct/graphique-kp"
import { direction, fetchCielCeSoir, HAUTEUR_MIN, nomPhase, type AstreCeSoir } from "@/lib/ciel-ce-soir"
import { echelleG, fetchAurores, lectureLyon } from "@/lib/aurores"
import { fetchLancements } from "@/lib/lancements"
import { fetchOrbites } from "@/lib/stations"
import { fetchMeteoEspace, lectureVent } from "@/lib/meteo-espace"
import { formatNumber } from "@/lib/units"
import { heureParis } from "@/lib/aurores"

export const metadata: Metadata = pageMeta({
  title: "Le ciel en direct",
  description:
    "Ce qu'on peut voir ce soir à l'œil nu au-dessus de Lyon, la position de l'ISS et de Tiangong, le risque d'aurores boréales et les prochains lancements de fusées.",
  path: "/en-direct",
})

export const revalidate = 900

const PARIS = "Europe/Paris"
const heure = (d: Date) => `${heureParis(d)} h`
const jourHeure = (d: Date) => `${d.toLocaleDateString("fr-FR", { timeZone: PARIS, weekday: "long" })} vers ${heure(d)}`
const dateLongue = (d: Date) => d.toLocaleDateString("fr-FR", { timeZone: PARIS, weekday: "long", day: "numeric", month: "long" })
const dateLancement = (iso: string, precise: boolean) => {
  const d = new Date(iso)
  return precise
    ? d.toLocaleString("fr-FR", { timeZone: PARIS, weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
    : d.toLocaleDateString("fr-FR", { timeZone: PARIS, month: "long", year: "numeric" })
}

function Section({ id, surtitre, titre, children }: { id: string; surtitre: string; titre: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-16 scroll-mt-24 first:mt-0">
      <p className="eyebrow mb-3">{surtitre}</p>
      <h2 id={id} className="text-h2 mb-6">
        {titre}
      </h2>
      {children}
    </section>
  )
}

const Indisponible = ({ service }: { service: string }) => (
  <p role="status" className="encadre">
    Ces données ne sont pas disponibles pour le moment ({service} ne répond pas). Réessaie un peu plus tard.
  </p>
)

function CarteAstre({ a }: { a: AstreCeSoir }) {
  const v = a.visibilite
  return (
    <li className={`panel p-5 ${v.visible ? "" : "opacity-70"}`}>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="font-display text-lg font-semibold">{a.nom}</h3>
        {a.magnitude !== null && <span className="font-mono text-xs text-muted-foreground">mag. {formatNumber(a.magnitude, 1)}</span>}
      </div>
      {v.visible && v.debut && v.fin && v.meilleur ? (
        <p className="mt-2 text-sm leading-relaxed text-foreground/90">
          Visible de <strong>{heure(v.debut)}</strong> à <strong>{heure(v.fin)}</strong>. Au plus haut vers {heure(v.meilleur.date)}, vers
          le <strong>{direction(v.meilleur.azimut)}</strong>, à {formatNumber(v.meilleur.hauteur, 0)}° au-dessus de l&apos;horizon.
        </p>
      ) : (
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Pas visible cette nuit : trop bas ou levé seulement en plein jour.
        </p>
      )}
      {a.lune && (
        <p className="mt-2 text-sm text-muted-foreground">
          {nomPhase(a.lune).replace(/^./, (c) => c.toUpperCase())}, éclairée à {formatNumber(a.lune.fraction * 100, 0)} %.
        </p>
      )}
    </li>
  )
}

export default async function EnDirectPage() {
  const maintenant = new Date()
  const [ciel, orbites, aurores, lancements, espace] = await Promise.all([
    fetchCielCeSoir(maintenant),
    fetchOrbites(),
    fetchAurores(maintenant),
    fetchLancements(),
    fetchMeteoEspace(maintenant),
  ])
  const kpRef = aurores ? Math.max(aurores.actuel?.kp ?? 0, aurores.maxPrevu?.kp ?? 0) : 0
  const lecture = lectureLyon(kpRef)
  const prochain = lancements?.find((l) => l.heurePrecise && new Date(l.date) > maintenant)

  return (
    <PageShell>
      <JsonLd data={breadcrumbLd([{ nom: "En direct", path: "/en-direct" }])} />
      <PageHeader surtitre="Outil" titre="Le ciel en direct">
        Ce qu&apos;on peut voir ce soir au-dessus de Lyon, où se trouvent les stations spatiales en ce moment, s&apos;il y a une chance de
        voir des aurores, et les prochaines fusées à décoller, toutes agences confondues.
      </PageHeader>

      <nav aria-label="Sections de la page" className="-mt-4 mb-12 flex flex-wrap gap-2">
        {[
          ["#ce-soir", "Ce soir à Lyon"],
          ["#stations", "Stations spatiales"],
          ["#aurores", "Aurores"],
          ["#vent-solaire", "Vent solaire"],
          ["#lancements", "Lancements"],
        ].map(([href, nom]) => (
          <a key={href} href={href} className="pastille">
            {nom}
          </a>
        ))}
      </nav>

      <Section id="ce-soir" surtitre="À l'œil nu" titre="Ce soir au-dessus de Lyon">
        {!ciel ? (
          <Indisponible service="le service Miriade de l'IMCCE" />
        ) : (
          <>
            <p className="measure mb-6 text-sm leading-relaxed text-muted-foreground">
              {ciel.nuit ? (
                <>
                  Nuit noire de {heure(ciel.nuit.debut)} à {heure(ciel.nuit.fin)} (nuit du {dateLongue(ciel.nuit.debut)}). Un astre est
                  compté visible quand il dépasse {HAUTEUR_MIN}° au-dessus de l&apos;horizon. Heures de Paris, à l&apos;heure près.
                </>
              ) : (
                "Le ciel ne devient pas assez sombre cette nuit."
              )}
            </p>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {ciel.astres.map((a) => (
                <CarteAstre key={a.nom} a={a} />
              ))}
            </ul>
            <p className="legende">
              Magnitude : plus elle est petite, plus l&apos;astre est brillant (Vénus atteint −4, les étoiles les plus faibles visibles en
              ville sont vers +3).
            </p>
          </>
        )}
      </Section>

      <Section id="stations" surtitre="En orbite" titre="L'ISS et Tiangong en ce moment">
        {orbites.length === 0 ? (
          <Indisponible service="Celestrak" />
        ) : (
          <>
            <p className="measure mb-6 text-sm leading-relaxed text-muted-foreground">
              Les deux stations habitées font le tour de la Terre en 90 minutes environ, à 28 000 km/h. Leur position est recalculée chaque
              seconde dans ton navigateur. Le trait montre leur trajet 45 minutes avant et après.
            </p>
            <CarteStations orbites={orbites} />
          </>
        )}
      </Section>

      <Section id="aurores" surtitre="Météo de l'espace" titre="Aurores boréales">
        {!aurores ? (
          <Indisponible service="le Space Weather Prediction Center de la NOAA" />
        ) : (
          <>
            <div className="mb-8 grid gap-3 sm:grid-cols-3">
              <div className="panel p-5">
                <p className="eyebrow mb-2">Kp actuel</p>
                <p className="font-display text-4xl font-bold tabular-nums">{aurores.actuel ? formatNumber(aurores.actuel.kp, 1) : "—"}</p>
                <p className="mt-1 text-xs text-muted-foreground">sur une échelle de 0 à 9</p>
              </div>
              <div className="panel p-5">
                <p className="eyebrow mb-2">Maximum prévu sur 24 h</p>
                <p className="font-display text-4xl font-bold tabular-nums">
                  {aurores.maxPrevu ? formatNumber(aurores.maxPrevu.kp, 1) : "—"}
                  {aurores.maxPrevu && echelleG(aurores.maxPrevu.kp) && (
                    <span className="ml-2 align-middle font-mono text-sm font-normal text-muted-foreground">
                      {echelleG(aurores.maxPrevu.kp)}
                    </span>
                  )}
                </p>
                {aurores.maxPrevu && <p className="mt-1 text-xs text-muted-foreground">{jourHeure(aurores.maxPrevu.date)}</p>}
              </div>
              <div className="panel p-5">
                <p className="eyebrow mb-2">Depuis Lyon</p>
                <p className="font-display text-xl font-semibold">{lecture.niveau}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{lecture.texte}</p>
              </div>
            </div>
            <GraphiqueKp serie={aurores.serie} maintenant={maintenant} />
            <p className="measure mt-6 text-sm leading-relaxed text-muted-foreground">
              L&apos;indice Kp mesure l&apos;agitation du champ magnétique terrien sous l&apos;effet du vent solaire. Plus il est élevé,
              plus les aurores descendent vers le sud. À la latitude de Lyon, il faut une tempête rare, avec un Kp de 8 ou plus, comme en
              mai et en octobre 2024.
            </p>
          </>
        )}
      </Section>

      <Section id="vent-solaire" surtitre="Météo de l'espace" titre="Vent solaire et bulletins de la NOAA">
        {!espace ? (
          <Indisponible service="le Space Weather Prediction Center de la NOAA" />
        ) : (
          <>
            {espace.vent && (
              <>
                <div className="mb-4 grid gap-3 sm:grid-cols-3">
                  <div className="panel p-5">
                    <p className="eyebrow mb-2">Vitesse du vent solaire</p>
                    <p className="font-display text-4xl font-bold tabular-nums">
                      {espace.vent.vitesse === null ? "—" : formatNumber(espace.vent.vitesse, 0)}
                      <span className="ml-1 text-base font-normal text-muted-foreground">km/s</span>
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">calme vers 400 km/s, rapide au-delà de 600</p>
                  </div>
                  <div className="panel p-5">
                    <p className="eyebrow mb-2">Densité</p>
                    <p className="font-display text-4xl font-bold tabular-nums">
                      {espace.vent.densite === null ? "—" : formatNumber(espace.vent.densite, 1)}
                      <span className="ml-1 text-base font-normal text-muted-foreground">protons/cm³</span>
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">habituellement entre 1 et 10</p>
                  </div>
                  <div className="panel p-5">
                    <p className="eyebrow mb-2">Champ magnétique Bz</p>
                    <p className="font-display text-4xl font-bold tabular-nums">
                      {espace.vent.bz === null ? "—" : formatNumber(espace.vent.bz, 1)}
                      <span className="ml-1 text-base font-normal text-muted-foreground">nT</span>
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">négatif (orienté vers le sud) : aurores plus probables</p>
                  </div>
                </div>
                <p className="measure mb-8 text-sm leading-relaxed text-foreground/90">
                  {lectureVent(espace.vent)}{" "}
                  <span className="text-muted-foreground">
                    Mesure du {dateLongue(espace.vent.date)} à {heure(espace.vent.date)}, par un satellite placé à 1,5 million de km de la
                    Terre, vers le Soleil : le vent mesuré nous atteint 30 à 60 minutes plus tard.
                  </span>
                </p>
              </>
            )}
            <h3 className="mb-3 font-display text-lg font-semibold">Bulletins des dernières 48 heures</h3>
            {espace.bulletins.length === 0 ? (
              <p className="text-sm text-muted-foreground">Aucun bulletin de la NOAA depuis deux jours : le Soleil est calme.</p>
            ) : (
              <ul className="divide-y divide-[hsl(var(--hairline))] border-y border-hairline text-sm">
                {espace.bulletins.map((b, i) => (
                  <li key={i} className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr] sm:gap-4">
                    <span className="font-mono text-xs text-muted-foreground">
                      {b.type} · {b.date.toLocaleDateString("fr-FR", { timeZone: PARIS, day: "numeric", month: "short" })} {heure(b.date)}
                    </span>
                    <span>{b.texte}</span>
                  </li>
                ))}
              </ul>
            )}
            <p className="legende">Bulletins traduits à partir des intitulés officiels de la NOAA ; les plus rares restent signalés sans traduction.</p>
          </>
        )}
      </Section>

      <Section id="lancements" surtitre="Toutes agences" titre="Prochains lancements">
        {!lancements ? (
          <Indisponible service="Launch Library 2" />
        ) : (
          <>
            {prochain && (
              <div className="surface mb-6 rounded-carte p-6">
                <p className="eyebrow mb-2">Prochain décollage</p>
                <p className="font-display text-2xl font-semibold">
                  {prochain.fusee} <span className="text-muted-foreground">· {prochain.mission}</span>
                </p>
                <p className="mt-2 text-lg">
                  <CompteARebours date={prochain.date} />
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {dateLancement(prochain.date, true)} · {prochain.lieu}
                </p>
              </div>
            )}
            <div className="cadre-tableau">
              <table className="tableau">
                <caption className="sr-only">Prochains lancements de fusées dans le monde</caption>
                <thead>
                  <tr>
                    <th scope="col">Date (heure de Paris)</th>
                    <th scope="col">Fusée et mission</th>
                    <th scope="col" className="max-sm:hidden">
                      Opérateur et lieu
                    </th>
                    <th scope="col">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {lancements.map((l) => (
                    <tr key={l.id}>
                      <td className="whitespace-nowrap font-mono text-xs">{dateLancement(l.date, l.heurePrecise)}</td>
                      <th scope="row" className="text-left font-medium">
                        {l.fusee}
                        <span className="block text-xs font-normal text-muted-foreground">
                          {l.mission}
                          {l.orbite && ` · ${l.orbite}`}
                          {/* Sur téléphone, la colonne de l'opérateur est masquée : il passe sous la mission. */}
                          <span className="block sm:hidden">{l.operateur}</span>
                        </span>
                      </th>
                      <td className="text-sm max-sm:hidden">
                        {l.operateur}
                        <span className="block text-xs text-muted-foreground">{l.lieu}</span>
                      </td>
                      <td className="whitespace-nowrap text-xs">
                        <span className={`inline-flex items-center gap-1.5 ${l.confirme ? "" : "text-muted-foreground"}`}>
                          <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${l.confirme ? "bg-accent" : "bg-foreground/30"}`} />
                          {l.statut}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="legende">Les dates bougent souvent : météo, problème technique, file d&apos;attente du pas de tir.</p>
          </>
        )}
      </Section>

      <PageSources
        ids={["imcce-miriade", "celestrak", "satellite-js", "noaa-swpc", "launch-library-2", "solar-system-scope"]}
        note="Ciel de ce soir mis à jour toutes les heures, aurores et lancements toutes les 30 minutes, orbites toutes les 6 heures."
      />
    </PageShell>
  )
}
