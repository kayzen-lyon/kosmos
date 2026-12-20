"use client"

import { useMemo, useState } from "react"
import { Body, Equator, Horizon, Observer } from "astronomy-engine"
import { ChoixLieu, useLieu } from "@/components/site/choix-lieu"
import { useData } from "@/hooks/use-data"
import { ConstellationsFileSchema, StarsFileSchema } from "@/lib/data-schemas"
import { horizontales, projeter, rayonEtoile } from "@/lib/carte-imprimable"
import { nomAffiche } from "@/lib/stars"
import { decalage } from "@/lib/lune"

const R = 440
const TAILLE = 1000
const ASTRES: [Body, string][] = [
  [Body.Moon, "Lune"],
  [Body.Mercury, "Mercure"],
  [Body.Venus, "Vénus"],
  [Body.Mars, "Mars"],
  [Body.Jupiter, "Jupiter"],
  [Body.Saturn, "Saturne"],
]

/** Valeur d'un champ « datetime-local » : ce soir à 22 h. */
function ceSoir22h() {
  const d = new Date()
  d.setHours(22, 0, 0, 0)
  const p = (n: number) => String(n).padStart(2, "0")
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T22:00`
}

/** Carte du ciel à imprimer, noir sur blanc, pour une date, une heure et un lieu choisis. */
export function CarteAImprimer() {
  const { data: etoilesF, error: e1 } = useData("/data/stars.json", StarsFileSchema)
  const { data: consF, error: e2 } = useData("/data/constellations.json", ConstellationsFileSchema)
  const [lieu] = useLieu()
  const [champ, setChamp] = useState(ceSoir22h)
  const [limite, setLimite] = useState(4.5)
  const [noms, setNoms] = useState(true)
  // L'heure saisie est celle du lieu choisi, pas celle de l'appareil.
  const date = useMemo(() => {
    const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(champ)
    if (!m) return new Date()
    const naif = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5])
    return new Date(naif - decalage(new Date(naif), lieu.fuseau) * 3_600_000)
  }, [champ, lieu.fuseau])
  const { latitude, longitude } = lieu

  const dessin = useMemo(() => {
    if (!etoilesF || !consF) return null
    const pos = (ra: number, dec: number) => {
      const h = horizontales(ra, dec, date, latitude, longitude)
      return { ...projeter(h.hauteur, h.azimut, R), hauteur: h.hauteur }
    }
    const etoiles = etoilesF.etoiles
      .filter((s) => s[2] <= limite)
      .map((s) => ({ ...pos(s[0], s[1]), mag: s[2], nom: s[5] && s[2] <= 1.6 ? nomAffiche(s[5]) : null }))
      .filter((p) => p.hauteur > 0)
    const lignes: string[] = []
    const etiquettes: { x: number; y: number; nom: string }[] = []
    for (const c of consF.constellations) {
      for (const l of c.lignes)
        for (let i = 1; i < l.length; i++) {
          const a = pos(l[i - 1][0], l[i - 1][1])
          const b = pos(l[i][0], l[i][1])
          if (a.hauteur > 0 && b.hauteur > 0) lignes.push(`M${a.x.toFixed(1)},${a.y.toFixed(1)}L${b.x.toFixed(1)},${b.y.toFixed(1)}`)
        }
      const m = pos(c.centre[0], c.centre[1])
      if (m.hauteur > 8) etiquettes.push({ x: m.x, y: m.y, nom: c.nom })
    }
    const obs = new Observer(latitude, longitude, 0)
    const astres = ASTRES.flatMap(([corps, nom]) => {
      const eq = Equator(corps, date, obs, true, true)
      const h = Horizon(date, obs, eq.ra, eq.dec, "normal")
      return h.altitude > 0 ? [{ ...projeter(h.altitude, h.azimuth, R), nom }] : []
    })
    return { etoiles, lignes, etiquettes, astres }
  }, [etoilesF, consF, date, latitude, longitude, limite])

  const titre = `Le ciel de ${lieu.id === "position" ? "ma position" : lieu.nom}, le ${date.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: lieu.fuseau,
  })} à ${date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: lieu.fuseau }).replace(":", " h ")}`

  return (
    <div>
      <div className="sans-impression mb-8 space-y-4">
        <ChoixLieu />
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label htmlFor="date-carte" className="mb-1 block text-sm text-muted-foreground">
              Date et heure (heure de {lieu.id === "position" ? "ta position" : lieu.nom})
            </label>
            <input id="date-carte" type="datetime-local" className="champ" value={champ} onChange={(e) => setChamp(e.target.value)} />
          </div>
          <div>
            <label htmlFor="limite-carte" className="mb-1 block text-sm text-muted-foreground">
              Étoiles affichées
            </label>
            <select id="limite-carte" className="champ min-h-9" value={limite} onChange={(e) => setLimite(Number(e.target.value))}>
              <option value={3.5}>Les plus brillantes (ciel de ville)</option>
              <option value={4.5}>Jusqu&apos;à la magnitude 4,5 (banlieue)</option>
              <option value={5.5}>Jusqu&apos;à la magnitude 5,5 (campagne)</option>
            </select>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={noms} onChange={(e) => setNoms(e.target.checked)} />
            Noms des constellations
          </label>
          <button type="button" className="btn-action" onClick={() => window.print()}>
            Imprimer la carte
          </button>
        </div>
        {(e1 || e2) && (
          <p role="status" className="encadre">
            Les catalogues d&apos;étoiles n&apos;ont pas pu être chargés. Recharge la page.
          </p>
        )}
      </div>

      <figure className="carte-imprimable mx-auto max-w-3xl rounded-carte bg-white p-4 text-black">
        <svg viewBox={`${-TAILLE / 2} ${-TAILLE / 2} ${TAILLE} ${TAILLE + 40}`} className="block h-auto w-full" role="img" aria-label={titre}>
          <rect x={-TAILLE / 2} y={-TAILLE / 2} width={TAILLE} height={TAILLE + 40} fill="white" />
          {[30, 60].map((h) => (
            <circle key={h} r={((90 - h) / 90) * R} fill="none" stroke="#bbb" strokeWidth="0.8" strokeDasharray="3 5" />
          ))}
          <circle r={R} fill="none" stroke="black" strokeWidth="2" />
          {dessin && (
            <>
              <path d={dessin.lignes.join("")} stroke="#888" strokeWidth="0.9" fill="none" />
              {dessin.etoiles.map((s, i) => (
                <circle key={i} cx={s.x.toFixed(1)} cy={s.y.toFixed(1)} r={rayonEtoile(s.mag).toFixed(2)} fill="black" />
              ))}
              {noms &&
                dessin.etiquettes.map((e) => (
                  <text key={e.nom} x={e.x} y={e.y} fontSize="12" fill="#555" textAnchor="middle" letterSpacing="1">
                    {e.nom.toUpperCase()}
                  </text>
                ))}
              {dessin.etoiles
                .filter((s) => s.nom)
                .map((s) => (
                  <text key={s.nom} x={s.x + 7} y={s.y - 6} fontSize="12" fill="black" fontStyle="italic">
                    {s.nom}
                  </text>
                ))}
              {dessin.astres.map((a) => (
                <g key={a.nom}>
                  <circle cx={a.x} cy={a.y} r="7" fill="white" stroke="black" strokeWidth="2" />
                  <circle cx={a.x} cy={a.y} r="2.5" fill="black" />
                  <text x={a.x + 10} y={a.y + 15} fontSize="13" fontWeight="bold" fill="black">
                    {a.nom}
                  </text>
                </g>
              ))}
            </>
          )}
          {[
            ["N", 0, -R - 18],
            ["S", 0, R + 30],
            ["E", -R - 24, 6],
            ["O", R + 24, 6],
          ].map(([t, x, y]) => (
            <text key={t as string} x={x} y={y} fontSize="22" fontWeight="bold" textAnchor="middle" fill="black">
              {t}
            </text>
          ))}
          <text x={0} y={-TAILLE / 2 + 22} fontSize="17" textAnchor="middle" fill="black">
            {titre}
          </text>
          <text x={0} y={TAILLE / 2 + 30} fontSize="12" textAnchor="middle" fill="#444">
            Tiens la carte au-dessus de ta tête, le N vers le nord. Cercles pointillés : 30° et 60° au-dessus de l&apos;horizon. Kosmos ·
            kosmos.kayzen-lyon.com
          </text>
        </svg>
      </figure>
      {!dessin && !e1 && !e2 && (
        <p role="status" className="mt-4 text-center text-sm text-muted-foreground">
          Chargement des étoiles…
        </p>
      )}
    </div>
  )
}
