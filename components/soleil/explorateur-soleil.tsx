"use client"

import { useEffect, useMemo, useState } from "react"
import { ChoixLieu, useLieu } from "@/components/site/choix-lieu"
import { dureesAnnee, hauteur, journeeSoleil, saisons } from "@/lib/soleil"
import { formatNumber } from "@/lib/units"

const POINTS_CARDINAUX = ["nord", "nord-est", "est", "sud-est", "sud", "sud-ouest", "ouest", "nord-ouest"]
const direction = (az: number) => POINTS_CARDINAUX[Math.round(az / 45) % 8]
const duree = (min: number | null) => (min === null ? "—" : `${Math.floor(min / 60)} h ${String(Math.round(min % 60)).padStart(2, "0")}`)

/** Courbe de la durée du jour sur l'année, avec le jour sélectionné. */
function CourbeAnnee({ points, aujourdhui, fuseau }: { points: { jour: Date; duree: number }[]; aujourdhui: number; fuseau: string }) {
  const W = 720
  const H = 220
  const x = (i: number) => 40 + (i / (points.length - 1)) * (W - 50)
  const y = (m: number) => H - 24 - (m / 1440) * (H - 40)
  const d = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.duree).toFixed(1)}`).join("")
  const mois = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"]
  const [survol, setSurvol] = useState<number | null>(null)
  const i = survol ?? aujourdhui
  const p = points[i]
  return (
    <figure>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full touch-none"
        role="img"
        aria-label="Durée du jour au fil de l'année"
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          const fx = ((e.clientX - r.left) / r.width) * W
          setSurvol(Math.max(0, Math.min(points.length - 1, Math.round(((fx - 40) / (W - 50)) * (points.length - 1)))))
        }}
        onPointerLeave={() => setSurvol(null)}
      >
        {[0, 6, 12, 18, 24].map((h) => (
          <g key={h}>
            <line x1={40} x2={W - 10} y1={y(h * 60)} y2={y(h * 60)} stroke="hsl(var(--hairline))" />
            <text x={32} y={y(h * 60) + 4} textAnchor="end" className="fill-muted-foreground font-mono text-[11px]">
              {h} h
            </text>
          </g>
        ))}
        {mois.map((m, k) => (
          <text key={k} x={x((k / 12) * (points.length - 1)) + 12} y={H - 6} className="fill-muted-foreground font-mono text-[11px]">
            {m}
          </text>
        ))}
        <path d={`${d}L${x(points.length - 1)},${y(0)}L${x(0)},${y(0)}Z`} fill="hsl(var(--primary) / 0.12)" />
        <path d={d} fill="none" stroke="hsl(var(--primary))" strokeWidth={2} />
        <line x1={x(i)} x2={x(i)} y1={16} y2={H - 24} stroke="hsl(var(--foreground) / 0.5)" strokeDasharray="3 3" />
        <circle cx={x(i)} cy={y(p.duree)} r={5} fill="hsl(var(--primary))" stroke="hsl(var(--background))" strokeWidth={2} />
      </svg>
      <figcaption className="legende" aria-live="polite">
        {p.jour.toLocaleDateString("fr-FR", { timeZone: fuseau, day: "numeric", month: "long" })} : {duree(p.duree)} de jour.
        {survol === null && " Survole la courbe pour lire un autre jour."}
      </figcaption>
    </figure>
  )
}

export function ExplorateurSoleil() {
  const [lieu] = useLieu()
  const [maintenant, setMaintenant] = useState<Date | null>(null)
  useEffect(() => {
    setMaintenant(new Date())
    const t = window.setInterval(() => setMaintenant(new Date()), 60_000)
    return () => window.clearInterval(t)
  }, [])

  const annee = maintenant?.getFullYear() ?? 2026
  const calc = useMemo(() => {
    if (!maintenant) return null
    const j = journeeSoleil(maintenant, lieu)
    const hier = journeeSoleil(new Date(maintenant.getTime() - 86400000), lieu)
    return { j, hier }
  }, [lieu, maintenant?.toDateString()]) // eslint-disable-line react-hooks/exhaustive-deps
  // Un point tous les deux jours : la courbe reste lisse et le calcul deux fois plus court.
  const annuel = useMemo(() => dureesAnnee(annee, lieu, 2), [annee, lieu])
  const s = useMemo(() => saisons(annee), [annee])

  const heure = (d: Date | null) => (d ? d.toLocaleTimeString("fr-FR", { timeZone: lieu.fuseau, hour: "2-digit", minute: "2-digit" }).replace(":", " h ") : "—")
  const jourMois = (d: Date) => d.toLocaleString("fr-FR", { timeZone: lieu.fuseau, weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })

  if (!maintenant || !calc) return <div className="h-96 animate-pulse rounded-carte bg-foreground/5" aria-hidden />

  const { j, hier } = calc
  const pos = hauteur(maintenant, lieu)
  const diff = j.duree !== null && hier.duree !== null ? j.duree - hier.duree : null
  const indexJour = Math.min(
    annuel.length - 1,
    Math.floor((maintenant.getTime() - Date.UTC(annee, 0, 1)) / 86400000 / 2),
  )

  return (
    <div className="space-y-12">
      <ChoixLieu />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="panel p-6 lg:col-span-1">
          <p className="eyebrow mb-3">En ce moment</p>
          <p className="font-display text-4xl font-bold tabular-nums">{formatNumber(pos.hauteur, 1)}°</p>
          <p className="mt-1 text-muted-foreground">
            {pos.hauteur > 0
              ? `au-dessus de l'horizon, vers le ${direction(pos.azimut)}`
              : pos.hauteur > -6
                ? "sous l'horizon : crépuscule civil, il fait encore clair"
                : pos.hauteur > -18
                  ? "sous l'horizon : crépuscule, le ciel s'assombrit"
                  : "sous l'horizon : nuit noire"}
          </p>
          <p className="mt-4 text-xs text-muted-foreground">Mis à jour chaque minute, heure de {lieu.nom}.</p>
        </div>

        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-carte border border-hairline bg-[hsl(var(--hairline))] text-sm sm:grid-cols-3 lg:col-span-2">
          {(
            [
              ["Lever", heure(j.lever)],
              ["Midi solaire", heure(j.midi)],
              ["Coucher", heure(j.coucher)],
              ["Durée du jour", j.polaire === "jour" ? "24 h (soleil de minuit)" : j.polaire === "nuit" ? "0 h (nuit polaire)" : duree(j.duree)],
              ["Par rapport à hier", diff === null ? "—" : `${diff >= 0 ? "+" : "−"}${formatNumber(Math.abs(diff), 1)} min`],
              ["Hauteur à midi", `${formatNumber(j.hauteurMidi, 1)}°`],
            ] as const
          ).map(([k, v]) => (
            <div key={k} className="bg-background p-4">
              <dt className="text-xs text-muted-foreground">{k}</dt>
              <dd className="mt-1 font-mono text-lg tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <section aria-labelledby="crepuscules">
        <h2 id="crepuscules" className="text-h2 mb-2">
          Aube et crépuscules
        </h2>
        <p className="measure mb-6 text-muted-foreground">
          Le ciel ne devient pas noir au coucher du Soleil. On parle de crépuscule civil jusqu&apos;à 6° sous l&apos;horizon, nautique jusqu&apos;à
          12°, astronomique jusqu&apos;à 18° : au-delà, c&apos;est la nuit noire, idéale pour observer les galaxies.
        </p>
        <div className="cadre-tableau">
          <table className="tableau">
            <caption className="sr-only">Heures de l&apos;aube et du crépuscule aujourd&apos;hui à {lieu.nom}</caption>
            <thead>
              <tr>
                <th scope="col">Moment</th>
                <th scope="col" className="text-right">
                  Matin
                </th>
                <th scope="col" className="text-right">
                  Soir
                </th>
              </tr>
            </thead>
            <tbody>
              {(
                [
                  ["Crépuscule civil (−6°)", j.aube.civile, j.crepuscule.civile],
                  ["Crépuscule nautique (−12°)", j.aube.nautique, j.crepuscule.nautique],
                  ["Crépuscule astronomique (−18°)", j.aube.astronomique, j.crepuscule.astronomique],
                ] as const
              ).map(([k, a, b]) => (
                <tr key={k}>
                  <th scope="row" className="text-left font-medium">
                    {k}
                  </th>
                  <td className="text-right font-mono">{heure(a)}</td>
                  <td className="text-right font-mono">{heure(b)}</td>
                </tr>
              ))}
              <tr>
                <th scope="row" className="text-left font-medium">
                  Heure dorée du soir (de 6° à −4°)
                </th>
                <td className="text-right font-mono text-muted-foreground">—</td>
                <td className="text-right font-mono">
                  {heure(j.heureDoree.debut)} → {heure(j.heureDoree.fin)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="legende">Un tiret : le Soleil ne descend pas si bas ce jour-là (nuits claires de l&apos;été aux latitudes élevées).</p>
      </section>

      <section aria-labelledby="annee">
        <h2 id="annee" className="text-h2 mb-6">
          La durée du jour en {annee}
        </h2>
        <CourbeAnnee points={annuel} aujourdhui={indexJour} fuseau={lieu.fuseau} />
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {(
            [
              ["Équinoxe de mars", s.printemps, "Début du printemps (hémisphère nord) : jour et nuit presque égaux."],
              ["Solstice de juin", s.ete, "Jour le plus long de l'année dans l'hémisphère nord."],
              ["Équinoxe de septembre", s.automne, "Début de l'automne : le Soleil se lève plein est."],
              ["Solstice de décembre", s.hiver, "Jour le plus court ; les jours rallongent ensuite."],
            ] as const
          ).map(([k, d, txt]) => (
            <li key={k} className="panel p-5">
              <p className="font-display font-semibold">{k}</p>
              <p className="mt-1 font-mono text-xs text-muted-foreground">{jourMois(d)}</p>
              <p className="mt-2 text-sm text-muted-foreground">{txt}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
