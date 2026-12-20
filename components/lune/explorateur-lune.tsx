"use client"

import { useEffect, useRef, useState } from "react"
import { DisqueLune } from "./disque-lune"
import { ChoixLieu, useLieu } from "@/components/site/choix-lieu"
import { LIEU_DEFAUT } from "@/lib/lieux"
import { ageLune, estCroissante, LUNAISON, NOM_PHASE, nomPhaseLune } from "@/lib/lune"
import type { DonneesLune } from "@/lib/lune-donnees"
import { formatNumber } from "@/lib/units"

const dateHeure = (iso: string, fuseau: string) =>
  new Date(iso).toLocaleString("fr-FR", { timeZone: fuseau, weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })
const datePhase = (iso: string, fuseau: string) =>
  new Date(iso).toLocaleString("fr-FR", { timeZone: fuseau, weekday: "short", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })
const heure = (hhmm: string | null) => (hhmm ? hhmm.replace(":", " h ") : "—")

/** Valeur d'un champ « datetime-local » (heure locale du navigateur). */
const versChamp = (d: Date) => {
  const p = (n: number) => String(n).padStart(2, "0")
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`
}

const cote = (v: number, pos: string, neg: string) => `${formatNumber(Math.abs(v), 1)}° ${v >= 0 ? pos : neg}`

export function ExplorateurLune({ initial }: { initial: DonneesLune }) {
  const [donnees, setDonnees] = useState(initial)
  const [date, setDate] = useState(() => new Date(initial.etat.date))
  const [etat, setEtat] = useState<"pret" | "chargement" | "erreur">("pret")
  const [message, setMessage] = useState("")
  const premier = useRef(true)
  const [lieu] = useLieu()
  const defaut = lieu.latitude === LIEU_DEFAUT.latitude && lieu.longitude === LIEU_DEFAUT.longitude
  const { latitude, longitude, fuseau } = lieu
  const nom = lieu.id === "position" ? "ta position" : lieu.nom

  useEffect(() => {
    // Les données reçues du serveur valent pour Lyon, maintenant : rien à recharger tant qu'on n'a changé ni la date ni le lieu.
    if (premier.current) {
      premier.current = false
      if (defaut) return
    }
    const ctrl = new AbortController()
    const t = window.setTimeout(async () => {
      setEtat("chargement")
      try {
        const ou = defaut ? "" : `&lat=${latitude}&lon=${longitude}&fuseau=${encodeURIComponent(fuseau)}`
        const r = await fetch(`/api/lune?date=${encodeURIComponent(date.toISOString())}${ou}`, { signal: ctrl.signal })
        const j = await r.json()
        if (!r.ok) throw new Error(j.erreur ?? "Erreur")
        setDonnees(j)
        setEtat("pret")
      } catch (e) {
        if (ctrl.signal.aborted) return
        setMessage(e instanceof Error ? e.message : "Erreur")
        setEtat("erreur")
      }
    }, 250)
    return () => {
      ctrl.abort()
      window.clearTimeout(t)
    }
  }, [date, defaut, latitude, longitude, fuseau])

  const e = donnees.etat
  const croissante = estCroissante(e)
  const phase = nomPhaseLune(e.fraction, croissante)
  const age = donnees.derniereNouvelle ? ageLune(new Date(e.date), new Date(donnees.derniereNouvelle)) : null
  const decaler = (ms: number) => setDate((d) => new Date(d.getTime() + ms))
  const diametre = (2 * e.rayonApparent) / 60

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
      <figure className="relative mx-auto w-full max-w-[34rem] px-6">
        <div className={`relative transition-opacity duration-300 ${etat === "chargement" ? "opacity-60" : ""}`}>
          <DisqueLune
            vue={{ centre: e.centre, anglePole: e.anglePole, soleil: e.soleil }}
            label={`La Lune le ${dateHeure(e.date, fuseau)} : ${phase.toLowerCase()}, éclairée à ${formatNumber(e.fraction * 100, 0)} %`}
          />
          {/* Repères célestes : nord en haut, est à gauche, comme quand on regarde le ciel. */}
          <span aria-hidden className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-6 font-mono text-[0.6875rem] text-muted-foreground">
            N
          </span>
          <span aria-hidden className="absolute left-0 top-1/2 -translate-x-5 -translate-y-1/2 font-mono text-[0.6875rem] text-muted-foreground">
            E
          </span>
          <span aria-hidden className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-5 font-mono text-[0.6875rem] text-muted-foreground">
            O
          </span>
        </div>
        <figcaption className="legende text-center">
          Rendu calculé pour {nom} : orientation, libration et éclairage d&apos;après l&apos;IMCCE. Nord céleste en haut, est à gauche.
        </figcaption>
      </figure>

      <div className="space-y-6">
        <ChoixLieu />
        <div className="panel p-5">
          <label htmlFor="date-lune" className="eyebrow mb-3">
            Date et heure (heure de ton appareil)
          </label>
          <input
            id="date-lune"
            type="datetime-local"
            className="champ mt-2 w-full"
            value={versChamp(date)}
            min="1900-01-01T00:00"
            max="2100-12-31T23:59"
            onChange={(ev) => {
              const d = new Date(ev.target.value)
              if (!Number.isNaN(d.getTime())) setDate(d)
            }}
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="btn-outil" onClick={() => decaler(-86400000)}>
              − 1 jour
            </button>
            <button type="button" className="btn-outil" onClick={() => decaler(-3600000)}>
              − 1 h
            </button>
            <button type="button" className="btn-outil" onClick={() => setDate(new Date())}>
              Maintenant
            </button>
            <button type="button" className="btn-outil" onClick={() => decaler(3600000)}>
              + 1 h
            </button>
            <button type="button" className="btn-outil" onClick={() => decaler(86400000)}>
              + 1 jour
            </button>
          </div>
          <p role="status" aria-live="polite" className="mt-3 min-h-5 text-xs text-muted-foreground">
            {etat === "chargement" ? "Calcul en cours…" : etat === "erreur" ? message : `Calculé pour le ${dateHeure(e.date, fuseau)}, heure de ${nom}.`}
          </p>
        </div>

        <div>
          <p className="eyebrow mb-2">Phase</p>
          <p className="font-display text-3xl font-bold">{phase}</p>
          <p className="mt-1 text-muted-foreground">
            Éclairée à <strong className="text-foreground">{formatNumber(e.fraction * 100, 1)} %</strong>
            {age !== null && (
              <>
                {" "}
                · âge {formatNumber(age, 1)} jours sur {formatNumber(LUNAISON, 1)}
              </>
            )}
          </p>
        </div>

        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-carte border border-hairline bg-[hsl(var(--hairline))] text-sm">
          {[
            ["Distance", `${formatNumber(e.distanceKm, 0)} km`],
            ["Taille dans le ciel", `${formatNumber(diametre, 1)}′ d'arc`],
            ["Lever", heure(donnees.jour?.lever ?? null)],
            ["Coucher", heure(donnees.jour?.coucher ?? null)],
            ["Au plus haut", heure(donnees.jour?.passage ?? null)],
            ["Magnitude", e.magnitude === null ? "—" : formatNumber(e.magnitude, 1)],
          ].map(([k, v]) => (
            <div key={k} className="bg-background p-3.5">
              <dt className="text-xs text-muted-foreground">{k}</dt>
              <dd className="mt-1 font-mono tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Distance mesurée depuis {nom}. Lever, coucher et passage : heures locales de {nom} pour la journée choisie, d&apos;après
          l&apos;USNO. Un tiret signifie que le phénomène
          n&apos;a pas lieu ce jour-là (la Lune se lève environ 50 minutes plus tard chaque jour).
        </p>

        <div className="panel p-5">
          <p className="eyebrow mb-2">Libration</p>
          <p className="text-sm leading-relaxed">
            Le centre du disque est à <strong>{cote(e.centre.lon, "E", "O")}</strong> et <strong>{cote(e.centre.lat, "N", "S")}</strong> de
            longitude et de latitude lunaires. On voit donc un peu au-delà du bord{" "}
            {Math.abs(e.centre.lon) >= Math.abs(e.centre.lat) ? (e.centre.lon >= 0 ? "est" : "ouest") : e.centre.lat >= 0 ? "nord" : "sud"} de
            la Lune.
          </p>
        </div>

        {donnees.prochaines.length > 0 && (
          <div>
            <p className="eyebrow mb-3">Prochaines phases</p>
            <ul className="divide-y divide-[hsl(var(--hairline))] text-sm">
              {donnees.prochaines.map((p) => (
                <li key={p.date} className="flex justify-between gap-4 py-2">
                  <span>{NOM_PHASE[p.type]}</span>
                  <span className="font-mono text-xs tabular-nums text-muted-foreground">{datePhase(p.date, fuseau)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}
