"use client"

import { useEffect, useState } from "react"
import { ChoixLieu, useLieu } from "@/components/site/choix-lieu"
import { algolObservable, ALGOL, DELTA_CEP, instants, MIRA } from "@/lib/variables"
import { formatNumber } from "@/lib/units"

/** Dates calculées dans le navigateur pour la ville choisie : minima d'Algol, maxima de Delta Cephei, prochain maximum de Mira. */
export function VariablesSelonLieu() {
  const [lieu] = useLieu()
  const [maintenant, setMaintenant] = useState<Date | null>(null)
  useEffect(() => setMaintenant(new Date()), [])
  if (!maintenant) return <p className="text-sm text-muted-foreground">Calcul des prochaines dates…</p>

  const fin = new Date(maintenant.getTime() + 30 * 86_400_000)
  const quand = (d: Date) =>
    d
      .toLocaleString("fr-FR", { timeZone: lieu.fuseau, weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })
      .replace(":", " h ")
  const minima = instants(ALGOL, maintenant, fin).map((d) => ({ d, ...algolObservable(d, lieu.latitude, lieu.longitude) }))
  const cepheide = instants(DELTA_CEP, maintenant, new Date(maintenant.getTime() + 12 * 86_400_000))
  const mira = instants(MIRA, maintenant, new Date(maintenant.getTime() + 400 * 86_400_000))[0]
  const nom = lieu.id === "position" ? "ta position" : lieu.nom

  return (
    <div className="space-y-10">
      <ChoixLieu />

      <section aria-labelledby="minima-algol">
        <h3 id="minima-algol" className="mb-2 font-display text-xl font-semibold">
          Minima d&apos;Algol des 30 prochains jours
        </h3>
        <p className="measure mb-4 text-sm text-muted-foreground">
          Heures de {nom}, à 15 minutes près : commence à regarder une à deux heures avant. « Visible » : nuit noire (Soleil à plus de 12°
          sous l&apos;horizon) et Algol à plus de 20° de hauteur.
        </p>
        <ul className="divide-y divide-[hsl(var(--hairline))] border-y border-hairline text-sm">
          {minima.map((m) => (
            <li key={m.d.getTime()} className={`flex flex-wrap justify-between gap-x-4 gap-y-1 py-2.5 ${m.observable ? "" : "text-muted-foreground"}`}>
              <span>{quand(m.d)}</span>
              <span>{m.observable ? <strong className="text-foreground">Visible, à {formatNumber(m.hauteur, 0)}° de hauteur</strong> : "Pas visible (jour ou trop bas)"}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="panel p-5">
          <p className="eyebrow mb-2">Prochain maximum de Mira</p>
          <p className="font-display text-2xl font-semibold">
            {mira.toLocaleDateString("fr-FR", { timeZone: lieu.fuseau, month: "long", year: "numeric" })}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">À un mois près : la période de Mira varie d&apos;un cycle à l&apos;autre.</p>
        </div>
        <div className="panel p-5">
          <p className="eyebrow mb-2">Prochains maxima de Delta Cephei</p>
          <ul className="text-sm">
            {cepheide.map((d) => (
              <li key={d.getTime()}>{d.toLocaleDateString("fr-FR", { timeZone: lieu.fuseau, weekday: "long", day: "numeric", month: "long" })}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
