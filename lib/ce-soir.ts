import { Body, Equator, Horizon, Illumination, Observer, SearchRiseSet } from "astronomy-engine"
import type { Lieu } from "./lieux"

const obs = (l: Pick<Lieu, "latitude" | "longitude">) => new Observer(l.latitude, l.longitude, 0)

/** Hauteur (degrés) d'un point du ciel d'ascension droite `ra` (degrés) et de déclinaison `dec` (degrés). */
export function hauteurRaDec(ra: number, dec: number, date: Date, lieu: Pick<Lieu, "latitude" | "longitude">) {
  return Horizon(date, obs(lieu), ra / 15, dec, "normal")
}

export function hauteurCorps(corps: Body, date: Date, lieu: Pick<Lieu, "latitude" | "longitude">) {
  const o = obs(lieu)
  const eq = Equator(corps, date, o, true, true)
  return Horizon(date, o, eq.ra, eq.dec, "normal")
}

export interface HeureNuit {
  date: Date
  soleil: number
  lune: number
  fractionLune: number
}

/**
 * La nuit qui vient, heure par heure, du coucher au lever du Soleil. Si la nuit est déjà commencée, les heures partent de maintenant ;
 * à moins de 3 heures du lever, c'est la nuit suivante qui est proposée.
 */
export function nuitQuiVient(maintenant: Date, lieu: Lieu): { coucher: Date; lever: Date; heures: HeureNuit[] } | null {
  const o = obs(lieu)
  let depart = maintenant
  let coucher: Date | undefined
  if (hauteurCorps(Body.Sun, maintenant, lieu).altitude < -0.8) {
    const leverProche = SearchRiseSet(Body.Sun, o, +1, maintenant, 1)?.date
    if (leverProche && leverProche.getTime() - maintenant.getTime() < 3 * 3_600_000) depart = leverProche
    else coucher = SearchRiseSet(Body.Sun, o, -1, new Date(maintenant.getTime() - 86_400_000), 1)?.date
  }
  coucher ??= SearchRiseSet(Body.Sun, o, -1, depart, 2)?.date
  if (!coucher) return null
  const lever = SearchRiseSet(Body.Sun, o, +1, coucher, 2)?.date
  if (!lever) return null
  const heures: HeureNuit[] = []
  const h0 = Math.floor(Math.max(coucher.getTime(), maintenant.getTime()) / 3_600_000) * 3_600_000
  for (let t = h0; t <= lever.getTime(); t += 3_600_000) {
    const d = new Date(t)
    heures.push({ date: d, soleil: hauteurCorps(Body.Sun, d, lieu).altitude, lune: hauteurCorps(Body.Moon, d, lieu).altitude, fractionLune: Illumination(Body.Moon, d).phase_fraction })
  }
  return { coucher, lever, heures }
}

export type Instrument = "oeil" | "jumelles" | "telescope"
export const NOM_INSTRUMENT: Record<Instrument, string> = { oeil: "À l'œil nu", jumelles: "Aux jumelles", telescope: "Au petit télescope" }

/** Instrument conseillé selon la magnitude et la taille (minutes d'arc) : un objet étendu paraît plus pâle que sa magnitude. */
export function instrument(mag: number, dimension: number | null): Instrument {
  const etendu = (dimension ?? 0) > 30 ? 0.7 : 0
  if (mag + etendu <= 4.5) return "oeil"
  if (mag + etendu <= 8) return "jumelles"
  return "telescope"
}

export interface Cible {
  id: string
  nom: string
  detail: string
  hauteur: number
  azimut: number
  magnitude: number
  instrument: Instrument
  lien?: string
}

const PLANETES: [Body, string][] = [
  [Body.Mercury, "Mercure"],
  [Body.Venus, "Vénus"],
  [Body.Mars, "Mars"],
  [Body.Jupiter, "Jupiter"],
  [Body.Saturn, "Saturne"],
  [Body.Uranus, "Uranus"],
  [Body.Neptune, "Neptune"],
]
const SLUG_PLANETE: Record<string, string> = { Mercure: "mercure", Vénus: "venus", Mars: "mars", Jupiter: "jupiter", Saturne: "saturne", Uranus: "uranus", Neptune: "neptune" }

export interface ObjetProfond {
  m: number
  nom: string | null
  type: string
  ra: number
  dec: number
  mag: number | null
  dimension: number | null
  lien: string | null
}

/** Ce qui est assez haut pour être observé à une date donnée (planètes à plus de 10°, ciel profond à plus de 25°). */
export function ciblesA(date: Date, lieu: Lieu, profonds: ObjetProfond[]): Cible[] {
  const res: Cible[] = []
  const lune = hauteurCorps(Body.Moon, date, lieu)
  if (lune.altitude > 5)
    res.push({ id: "lune", nom: "La Lune", detail: `éclairée à ${Math.round(Illumination(Body.Moon, date).phase_fraction * 100)} %`, hauteur: lune.altitude, azimut: lune.azimuth, magnitude: Illumination(Body.Moon, date).mag, instrument: "oeil", lien: "/lune" })
  for (const [corps, nom] of PLANETES) {
    const h = hauteurCorps(corps, date, lieu)
    if (h.altitude < 10) continue
    const mag = Illumination(corps, date).mag
    res.push({ id: nom, nom, detail: "planète", hauteur: h.altitude, azimut: h.azimuth, magnitude: mag, instrument: mag <= 5.5 ? "oeil" : mag <= 8 ? "jumelles" : "telescope", lien: `/planetes/${SLUG_PLANETE[nom]}` })
  }
  for (const o of profonds) {
    if (o.mag === null) continue
    const h = hauteurRaDec(o.ra, o.dec, date, lieu)
    if (h.altitude < 25) continue
    res.push({ id: `M${o.m}`, nom: `M${o.m}${o.nom ? ` · ${o.nom}` : ""}`, detail: o.type, hauteur: h.altitude, azimut: h.azimuth, magnitude: o.mag, instrument: instrument(o.mag, o.dimension), lien: o.lien ?? undefined })
  }
  return res.sort((a, b) => a.magnitude - b.magnitude)
}
