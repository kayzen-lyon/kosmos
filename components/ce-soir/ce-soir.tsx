"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { ChoixLieu, useLieu } from "@/components/site/choix-lieu"
import { ciblesA, NOM_INSTRUMENT, nuitQuiVient, type Instrument, type ObjetProfond } from "@/lib/ce-soir"
import { NOM_NOTE, noteHeure, type HeureMeteo, type Note } from "@/lib/meteo"
import { passagesVisibles, type Passage } from "@/lib/passages"
import type { OrbiteStation } from "@/lib/stations"
import { formatNumber } from "@/lib/units"

const POINTS = ["nord", "nord-est", "est", "sud-est", "sud", "sud-ouest", "ouest", "nord-ouest"]
const dir = (az: number) => POINTS[Math.round((((az % 360) + 360) % 360) / 45) % 8]
/** « au nord », « à l'est » ; « vers le nord », « vers l'ouest ». */
const au = (az: number) => (/^(est|ouest)$/.test(dir(az)) ? `à l'${dir(az)}` : `au ${dir(az)}`)
const versLe = (az: number) => (/^(est|ouest)$/.test(dir(az)) ? `vers l'${dir(az)}` : `vers le ${dir(az)}`)
const FOND: Record<Note, string> = { 1: "bg-foreground/5", 2: "bg-accent/15", 3: "bg-accent/30", 4: "bg-accent/50", 5: "bg-accent/75" }

type Etat<T> = { donnees: T | null; erreur: string | null }

function useJson<T>(url: string | null): Etat<T> {
  const [etat, setEtat] = useState<Etat<T>>({ donnees: null, erreur: null })
  useEffect(() => {
    if (!url) return
    let vivant = true
    setEtat({ donnees: null, erreur: null })
    fetch(url)
      .then(async (r) => {
        const j = await r.json()
        if (!r.ok) throw new Error(j?.erreur ?? "Service indisponible.")
        return j as T
      })
      .then(
        (d) => vivant && setEtat({ donnees: d, erreur: null }),
        (e: Error) => vivant && setEtat({ donnees: null, erreur: e.message }),
      )
    return () => {
      vivant = false
    }
  }, [url])
  return etat
}

export function CeSoir({ profonds }: { profonds: ObjetProfond[] }) {
  const [lieu] = useLieu()
  const [maintenant, setMaintenant] = useState<Date | null>(null)
  useEffect(() => {
    setMaintenant(new Date())
    const t = window.setInterval(() => setMaintenant(new Date()), 300_000)
    return () => window.clearInterval(t)
  }, [])
  const meteo = useJson<HeureMeteo[]>(maintenant ? `/api/meteo?lat=${lieu.latitude.toFixed(1)}&lon=${lieu.longitude.toFixed(1)}` : null)
  const stations = useJson<OrbiteStation[]>(maintenant ? "/api/stations" : null)

  const heure = (d: Date) => d.toLocaleTimeString("fr-FR", { timeZone: lieu.fuseau, hour: "2-digit", minute: "2-digit" }).replace(":", " h ")
  const jour = (d: Date) => d.toLocaleDateString("fr-FR", { timeZone: lieu.fuseau, weekday: "long", day: "numeric", month: "long" })
  const heureCourte = (d: Date) => `${d.toLocaleTimeString("fr-FR", { timeZone: lieu.fuseau, hour: "2-digit" }).replace(/\D/g, "")} h`

  const nuit = useMemo(() => (maintenant ? nuitQuiVient(maintenant, lieu) : null), [maintenant, lieu])
  const nuages = useMemo(() => new Map((meteo.donnees ?? []).map((h) => [h.date, h])), [meteo.donnees])

  const heures = useMemo(
    () =>
      (nuit?.heures ?? []).map((h) => {
        const m = nuages.get(h.date.toISOString())
        return { ...h, meteo: m ?? null, note: m ? noteHeure({ nuages: m.nuages, soleil: h.soleil, lune: h.lune, fractionLune: h.fractionLune }) : null }
      }),
    [nuit, nuages],
  )
  const sombres = heures.filter((h) => h.soleil < -12)
  const meilleure = sombres.filter((h) => h.note).sort((a, b) => (b.note?.valeur ?? 0) - (a.note?.valeur ?? 0))[0]
  const noire = heures.filter((h) => h.soleil < -18)

  const passages = useMemo<Passage[]>(() => {
    if (!stations.donnees || !maintenant) return []
    return stations.donnees
      .flatMap((s) => passagesVisibles(s.omm, s.nom, lieu.latitude, lieu.longitude, maintenant, 5))
      .filter((p) => p.fin > maintenant)
      .sort((a, b) => a.debut.getTime() - b.debut.getTime())
  }, [stations.donnees, lieu, maintenant])

  // Moments proposés pour la liste des cibles : début de nuit noire (ou nautique), milieu de nuit, avant l'aube.
  const moments = useMemo(() => {
    const ref = noire.length ? noire : sombres
    if (!ref.length) return []
    const debut = ref[0].date
    const fin = ref[ref.length - 1].date
    const milieu = new Date((debut.getTime() + fin.getTime()) / 2)
    const tous = [
      { cle: "soir", nom: "En début de nuit", date: new Date(debut.getTime() + 1_800_000) },
      { cle: "minuit", nom: "En milieu de nuit", date: milieu },
      { cle: "aube", nom: "Avant l'aube", date: new Date(fin.getTime() - 1_800_000) },
    ]
    // Seulement les moments à venir, espacés d'au moins une heure et demie.
    const res: typeof tous = []
    for (const m of tous) {
      if (maintenant && m.date.getTime() < maintenant.getTime() - 900_000) continue
      if (res.length && m.date.getTime() - res[res.length - 1].date.getTime() < 5_400_000) continue
      res.push(m)
    }
    return res
  }, [noire, sombres, maintenant])
  const [choix, setChoix] = useState("soir")
  const moment = moments.find((m) => m.cle === choix) ?? moments[0]
  const cibles = useMemo(() => (moment ? ciblesA(moment.date, lieu, profonds) : []), [moment, lieu, profonds])

  if (!maintenant) return <div className="h-96 animate-pulse rounded-carte bg-foreground/5" aria-hidden />

  return (
    <div className="space-y-16">
      <ChoixLieu />

      <section aria-labelledby="meteo">
        <h2 id="meteo" className="text-h2 mb-2">
          La nuit qui vient
        </h2>
        {nuit && (
          <p className="measure mb-6 text-muted-foreground">
            {nuit.coucher < maintenant ? "Soleil couché depuis" : "Coucher du Soleil"} {heure(nuit.coucher)}, lever {heure(nuit.lever)}.{" "}
            {noire.length
              ? `Nuit noire de ${heure(noire[0].date)} à ${heure(new Date(noire[noire.length - 1].date.getTime() + 3_600_000))} environ.`
              : "Pas de nuit complètement noire : le Soleil ne descend pas à 18° sous l'horizon."}{" "}
            Lune éclairée à {Math.round((heures[0]?.fractionLune ?? 0) * 100)} %.
          </p>
        )}

        <div className="panel mb-6 p-5" aria-live="polite">
          {meteo.erreur ? (
            <p className="text-muted-foreground">{meteo.erreur} Les heures et la Lune ci-dessous restent justes.</p>
          ) : !meteo.donnees ? (
            <p className="text-muted-foreground">Chargement de la prévision…</p>
          ) : meilleure?.note ? (
            <p>
              <span className="mb-2 block"><span className="eyebrow">Notre avis</span></span>
              <span className="font-display text-2xl font-bold">{NOM_NOTE[meilleure.note.note]}</span>
              <span className="text-muted-foreground">
                {" "}
                — meilleur moment vers {heureCourte(meilleure.date)} : {meilleure.meteo?.nuages} % de nuages
                {meilleure.lune > 0 ? `, Lune levée (${Math.round(meilleure.fractionLune * 100)} %)` : ", Lune couchée"}.
              </span>
            </p>
          ) : (
            <p className="text-muted-foreground">Prévision indisponible pour ces heures.</p>
          )}
        </div>

        {/* Bande horaire : défilement interne sur mobile, la page ne déborde pas. */}
        <div className="relative overflow-x-auto pb-2">
          <table className="w-full min-w-[40rem] whitespace-nowrap border-separate border-spacing-1 text-center text-xs">
            <caption className="sr-only">Prévision heure par heure pour {lieu.nom}</caption>
            <thead>
              <tr>
                <th scope="row" className="text-left font-normal text-muted-foreground">
                  Heure
                </th>
                {heures.map((h) => (
                  <th key={h.date.toISOString()} scope="col" className="font-mono font-normal text-muted-foreground">
                    {heureCourte(h.date)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row" className="text-left font-normal text-muted-foreground">
                  Nuages
                </th>
                {heures.map((h) => (
                  <td key={h.date.toISOString()} className="font-mono">
                    {h.meteo ? `${h.meteo.nuages} %` : "—"}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row" className="text-left font-normal text-muted-foreground">
                  Ciel
                </th>
                {heures.map((h) => (
                  <td key={h.date.toISOString()} className="text-[0.6875rem]">
                    {h.soleil > -6 ? "clair" : h.soleil > -12 ? "crépuscule" : h.soleil > -18 ? "sombre" : "noir"}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row" className="text-left font-normal text-muted-foreground">
                  Lune
                </th>
                {heures.map((h) => (
                  <td key={h.date.toISOString()} className="font-mono">
                    {h.lune > 0 ? `${Math.round(h.lune)}°` : "—"}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row" className="text-left font-normal text-muted-foreground">
                  Note
                </th>
                {heures.map((h) => (
                  <td key={h.date.toISOString()} className={`rounded-md py-2 font-semibold ${h.note ? FOND[h.note.note] : ""}`} title={h.note ? NOM_NOTE[h.note.note] : undefined}>
                    {h.note ? h.note.note : "—"}
                    {h.note && <span className="sr-only"> sur 5, {NOM_NOTE[h.note.note]}</span>}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
        <p className="legende">
          Note de 1 à 5 pour observer les étoiles et les galaxies : les nuages comptent le plus, puis l&apos;obscurité et la Lune. « Lune » : sa
          hauteur au-dessus de l&apos;horizon.
        </p>
      </section>

      <section aria-labelledby="stations">
        <h2 id="stations" className="text-h2 mb-2">
          Voir passer l&apos;ISS et Tiangong
        </h2>
        <p className="measure mb-6 text-muted-foreground">
          Les stations brillent comme des étoiles qui se déplacent sans clignoter, en quelques minutes d&apos;un bord du ciel à l&apos;autre. On
          ne les voit qu&apos;à l&apos;aube ou au crépuscule, quand elles sont encore éclairées par le Soleil alors que le ciel est sombre.
        </p>
        {stations.erreur ? (
          <p className="encadre">{stations.erreur}</p>
        ) : !stations.donnees ? (
          <p className="text-muted-foreground">Calcul des passages…</p>
        ) : passages.length === 0 ? (
          <p className="encadre">Aucun passage visible depuis {lieu.nom} dans les 5 prochains jours.</p>
        ) : (
          <ol className="grid gap-3 md:grid-cols-2">
            {passages.slice(0, 8).map((p) => {
              const nuagesMax = nuages.get(new Date(Math.floor(p.max.getTime() / 3_600_000) * 3_600_000).toISOString())
              return (
                <li key={p.station + p.debut.toISOString()} className="panel p-4">
                  <p className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-display font-semibold">
                      {p.station} · <span className="first-letter:uppercase">{jour(p.debut)}</span>
                    </span>
                    <span className="font-mono text-sm">{heure(p.debut)}</span>
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Apparaît {au(p.azDebut)}, monte jusqu&apos;à {Math.round(p.hauteurMax)}° {versLe(p.azMax)} à {heure(p.max)}, disparaît{" "}
                    {au(p.azFin)} à {heure(p.fin)}.
                  </p>
                  <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-muted-foreground">
                    <span>magnitude {formatNumber(p.magnitude, 1)}</span>
                    <span>{Math.max(1, Math.round((p.fin.getTime() - p.debut.getTime()) / 60000))} min visible</span>
                    {nuagesMax && <span>{nuagesMax.nuages} % de nuages</span>}
                  </p>
                </li>
              )
            })}
          </ol>
        )}
        <p className="legende">
          Calcul SGP4 à partir des orbites de CelesTrak, comparé à heavens-above pour Lyon : écart de quelques secondes. Magnitude estimée (−3 :
          plus brillant que toutes les étoiles).
        </p>
      </section>

      <section aria-labelledby="cibles">
        <h2 id="cibles" className="text-h2 mb-2">
          Que voir ce soir ?
        </h2>
        {moments.length === 0 ? (
          <p className="encadre">Le ciel ne devient pas assez sombre cette nuit pour observer le ciel profond.</p>
        ) : (
          <>
            <div role="group" aria-label="Moment de la nuit" className="mb-6 flex flex-wrap gap-2">
              {moments.map((m) => (
                <button key={m.cle} type="button" aria-pressed={m.cle === moment?.cle} onClick={() => setChoix(m.cle)} className="btn-outil aria-pressed:border-accent/60 aria-pressed:bg-accent/10">
                  {m.nom} · {heure(m.date)}
                </button>
              ))}
            </div>
            <div className="grid gap-6 lg:grid-cols-3">
              {(["oeil", "jumelles", "telescope"] as Instrument[]).map((ins) => {
                const liste = cibles.filter((c) => c.instrument === ins).slice(0, 8)
                return (
                  <div key={ins}>
                    <h3 className="mb-3 font-display text-lg font-semibold">{NOM_INSTRUMENT[ins]}</h3>
                    {liste.length === 0 ? (
                      <p className="text-sm text-muted-foreground">Rien d&apos;assez haut à ce moment.</p>
                    ) : (
                      <ul className="divide-y divide-[hsl(var(--hairline))] border-y border-hairline text-sm">
                        {liste.map((c) => (
                          <li key={c.id} className="py-2.5">
                            {c.lien ? (
                              <Link href={c.lien} className="lien font-medium">
                                {c.nom}
                              </Link>
                            ) : (
                              <span className="font-medium">{c.nom}</span>
                            )}
                            <span className="block text-xs text-muted-foreground">
                              {c.detail} · {Math.round(c.hauteur)}° de hauteur {versLe(c.azimut)} · magnitude {formatNumber(c.magnitude, 1)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )
              })}
            </div>
          </>
        )}
      </section>
    </div>
  )
}
