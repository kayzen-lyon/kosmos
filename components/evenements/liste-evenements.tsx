"use client"

import { useEffect, useMemo, useState } from "react"
import { NOM_CATEGORIE, type Categorie, type Evenement } from "@/lib/evenements-noms"

const PARIS = "Europe/Paris"
const ORDRE: Categorie[] = ["eclipse", "planete", "rapprochement", "filantes", "lune", "saison"]
const PASTILLE: Record<Categorie, string> = {
  eclipse: "bg-primary",
  planete: "bg-accent",
  rapprochement: "bg-accent/60",
  filantes: "bg-foreground/70",
  lune: "bg-foreground/35",
  saison: "bg-foreground/20",
}

/** « aujourd'hui », « demain », « dans 12 jours », d'après les dates du calendrier de Paris. */
function relatif(date: string, maintenant: Date) {
  const jour = (d: Date) => Date.UTC(...(d.toLocaleDateString("en-CA", { timeZone: PARIS }).split("-").map(Number) as [number, number, number]))
  const n = Math.round((jour(new Date(date)) - jour(maintenant)) / 86400000)
  if (n < 0) return "passé"
  if (n === 0) return "aujourd'hui"
  if (n === 1) return "demain"
  if (n < 60) return `dans ${n} jours`
  return `dans ${Math.round(n / 30.4)} mois`
}

/** Liste des événements, regroupés par mois, filtrables par catégorie. */
export function ListeEvenements({ evenements }: { evenements: Evenement[] }) {
  const [actives, setActives] = useState<Set<Categorie>>(() => new Set(ORDRE.filter((c) => c !== "lune")))
  const [essentiel, setEssentiel] = useState(false)
  // Date du navigateur, connue seulement après l'affichage : la page générée sur le serveur reste identique pour tous.
  const [maintenant, setMaintenant] = useState<Date | null>(null)
  useEffect(() => setMaintenant(new Date()), [])

  const mois = useMemo(() => {
    const m = new Map<string, Evenement[]>()
    for (const e of evenements) {
      if (!actives.has(e.categorie) || (essentiel && e.importance < 2)) continue
      const cle = new Date(e.date).toLocaleDateString("fr-FR", { timeZone: PARIS, month: "long", year: "numeric" })
      m.set(cle, [...(m.get(cle) ?? []), e])
    }
    return [...m]
  }, [evenements, actives, essentiel])

  const basculer = (c: Categorie) =>
    setActives((s) => {
      const n = new Set(s)
      if (n.has(c)) n.delete(c)
      else n.add(c)
      return n
    })

  return (
    <div>
      <fieldset className="mb-8">
        <legend className="eyebrow mb-3">Afficher</legend>
        <div className="flex flex-wrap gap-2">
          {ORDRE.map((c) => (
            <label key={c} className="pastille cursor-pointer gap-2 has-[:checked]:border-accent/60 has-[:checked]:bg-accent/10">
              <input type="checkbox" className="accent-[hsl(var(--accent))]" checked={actives.has(c)} onChange={() => basculer(c)} />
              <span aria-hidden className={`h-2 w-2 rounded-full ${PASTILLE[c]}`} />
              {NOM_CATEGORIE[c]}
            </label>
          ))}
          <label className="pastille cursor-pointer gap-2 has-[:checked]:border-primary/60 has-[:checked]:bg-primary/10">
            <input type="checkbox" className="accent-[hsl(var(--primary))]" checked={essentiel} onChange={(e) => setEssentiel(e.target.checked)} />
            Seulement l&apos;essentiel
          </label>
        </div>
      </fieldset>

      <p role="status" className="sr-only">
        {mois.reduce((n, [, l]) => n + l.length, 0)} événements affichés
      </p>

      {mois.length === 0 ? (
        <p className="encadre">Aucun événement pour ces critères.</p>
      ) : (
        <div className="space-y-12">
          {mois.map(([nom, liste]) => (
            <section key={nom} aria-label={nom}>
              <h3 className="mb-4 font-display text-2xl font-bold first-letter:uppercase">{nom}</h3>
              <ol className="divide-y divide-[hsl(var(--hairline))] border-y border-hairline">
                {liste.map((e) => {
                  const d = new Date(e.date)
                  return (
                    <li key={e.id} className="grid grid-cols-[4.5rem_1fr] gap-4 py-4 sm:grid-cols-[7rem_1fr]">
                      <time dateTime={e.date} className="font-mono text-xs leading-relaxed text-muted-foreground">
                        <span className="block text-base font-semibold text-foreground">
                          {d.toLocaleDateString("fr-FR", { timeZone: PARIS, day: "numeric", month: "short" })}
                        </span>
                        {d.toLocaleDateString("fr-FR", { timeZone: PARIS, weekday: "short" })}{" "}
                        {d.toLocaleTimeString("fr-FR", { timeZone: PARIS, hour: "2-digit", minute: "2-digit" }).replace(":", " h ")}
                        {maintenant && <span className="mt-1 block text-accent">{relatif(e.date, maintenant)}</span>}
                      </time>
                      <div>
                        <p className="flex items-center gap-2 font-medium">
                          <span aria-hidden className={`h-2 w-2 shrink-0 rounded-full ${PASTILLE[e.categorie]}`} />
                          {e.titre}
                          {e.importance === 3 && (
                            <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[0.6875rem] font-medium text-foreground">À ne pas manquer</span>
                          )}
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{e.texte}</p>
                        <p className="sr-only">Catégorie : {NOM_CATEGORIE[e.categorie]}</p>
                      </div>
                    </li>
                  )
                })}
              </ol>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
