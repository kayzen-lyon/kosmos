import { AngleFromSun, Body, Constellation, Equator, Horizon, Illumination, Observer, SearchRiseSet } from "astronomy-engine"
import { direction } from "./ciel-ce-soir"
import { evenements, type Evenement } from "./evenements"
import { LIEU_DEFAUT, type Lieu } from "./lieux"
import { decalageParis } from "./lune"

/** Premier mois des archives : l'année de mise en ligne du site. */
export const PREMIER_MOIS = { annee: 2026, mois: 1 }

/** « 2026-12 » → { annee: 2026, mois: 12 }, ou null si l'adresse n'est pas un mois entre le premier mois des archives et 2100. */
export function lireMois(texte: string): { annee: number; mois: number } | null {
  const m = /^(\d{4})-(\d{2})$/.exec(texte)
  if (!m) return null
  const annee = Number(m[1])
  const mois = Number(m[2])
  if (mois < 1 || mois > 12 || annee > 2100) return null
  if (annee * 12 + mois < PREMIER_MOIS.annee * 12 + PREMIER_MOIS.mois) return null
  return { annee, mois }
}

export const cleMois = (annee: number, mois: number) => `${annee}-${String(mois).padStart(2, "0")}`

/** Mois qui suit (ou précède, avec −1) un mois donné. */
export function decalerMois(annee: number, mois: number, n: number) {
  const t = annee * 12 + (mois - 1) + n
  return { annee: Math.floor(t / 12), mois: (t % 12) + 1 }
}

/** Mois en cours à Paris. */
export function moisCourant(maintenant = new Date()) {
  const [annee, mois] = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Paris" }).format(maintenant).split("-").map(Number)
  return { annee, mois }
}

/** Mois des archives publiés d'avance, au format « 2026-12 » : du premier mois au mois prochain. */
export function moisArchives(maintenant = new Date()): string[] {
  const courant = moisCourant(maintenant)
  const fin = decalerMois(courant.annee, courant.mois, 1)
  const res: string[] = []
  for (let m = PREMIER_MOIS; m.annee * 12 + m.mois <= fin.annee * 12 + fin.mois; m = decalerMois(m.annee, m.mois, 1))
    res.push(cleMois(m.annee, m.mois))
  return res
}

/** Minuit à Paris le premier jour du mois, en temps universel. */
export function debutMoisParis(annee: number, mois: number) {
  const midi = new Date(Date.UTC(annee, mois - 1, 1, 12))
  return new Date(Date.UTC(annee, mois - 1, 1) - decalageParis(midi) * 3_600_000)
}

const PLANETES: [Body, string][] = [
  [Body.Mercury, "Mercure"],
  [Body.Venus, "Vénus"],
  [Body.Mars, "Mars"],
  [Body.Jupiter, "Jupiter"],
  [Body.Saturn, "Saturne"],
]

export type Moment = "soir" | "matin" | "nuit" | "milieu" | "invisible"

export interface PlaneteDuMois {
  nom: string
  moment: Moment
  /** Heure de l'observation conseillée, hauteur et direction, ou null si la planète ne se voit pas. */
  date: Date | null
  hauteur: number | null
  direction: string | null
  magnitude: number
  /** Symbole de la constellation (« Ori »), traduit par l'appelant. */
  constellation: string
  /** Angle avec le Soleil vu de la Terre, en degrés. */
  elongation: number
  /** Lever pendant la nuit (planète du matin) ou coucher pendant la nuit (planète du soir), sinon null. */
  lever: Date | null
  coucher: Date | null
}

/** Hauteur minimale pour dire qu'une planète « se voit » : basse, mais au-dessus d'un horizon dégagé. */
const HAUTEUR_VUE = 5

/**
 * Où et quand voir chaque planète au milieu du mois : une heure après le coucher du Soleil, une heure avant son lever,
 * et au milieu de la nuit. Trop près du Soleil (moins de 12°), une planète est noyée dans sa lumière.
 */
export function planetesDuMois(annee: number, mois: number, lieu: Lieu = LIEU_DEFAUT): PlaneteDuMois[] {
  const obs = new Observer(lieu.latitude, lieu.longitude, 0)
  const milieu = new Date(Date.UTC(annee, mois - 1, 15, 12))
  const coucher = SearchRiseSet(Body.Sun, obs, -1, milieu, 1)?.date
  const lever = coucher ? SearchRiseSet(Body.Sun, obs, +1, coucher, 1)?.date : undefined
  if (!coucher || !lever) return []
  const soir = new Date(coucher.getTime() + 3_600_000)
  const matin = new Date(lever.getTime() - 3_600_000)
  const nuit = new Date((coucher.getTime() + lever.getTime()) / 2)

  return PLANETES.map(([corps, nom]) => {
    const pos = (d: Date) => {
      const eq = Equator(corps, d, obs, true, true)
      return Horizon(d, obs, eq.ra, eq.dec, "normal")
    }
    const eq = Equator(corps, milieu, obs, true, true)
    const pendantLaNuit = (d: Date | undefined) => (d && d > coucher && d < lever ? d : null)
    const base = {
      nom,
      lever: pendantLaNuit(SearchRiseSet(corps, obs, +1, coucher, 1)?.date),
      coucher: pendantLaNuit(SearchRiseSet(corps, obs, -1, coucher, 1)?.date),
      magnitude: Illumination(corps, milieu).mag,
      constellation: Constellation(eq.ra, eq.dec).symbol,
      elongation: AngleFromSun(corps, milieu),
    }
    const [s, m, n] = [pos(soir), pos(matin), pos(nuit)]
    const avec = (moment: Moment, d: Date, h: { altitude: number; azimuth: number }) => ({
      ...base,
      moment,
      date: d,
      hauteur: h.altitude,
      direction: direction(h.azimuth),
    })
    if (base.elongation < 12) return { ...base, moment: "invisible" as const, date: null, hauteur: null, direction: null }
    if (s.altitude >= HAUTEUR_VUE && m.altitude >= HAUTEUR_VUE && n.altitude >= HAUTEUR_VUE) return avec("nuit", nuit, n)
    if (s.altitude >= HAUTEUR_VUE) return avec("soir", soir, s)
    if (m.altitude >= HAUTEUR_VUE) return avec("matin", matin, m)
    if (n.altitude >= HAUTEUR_VUE) return avec("milieu", nuit, n)
    return { ...base, moment: "invisible" as const, date: null, hauteur: null, direction: null }
  })
}

/** Les événements du mois (heure de Paris), calculés pour Lyon comme le calendrier du ciel. */
export function evenementsDuMois(annee: number, mois: number): Evenement[] {
  const suivant = decalerMois(annee, mois, 1)
  return evenements(debutMoisParis(annee, mois), debutMoisParis(suivant.annee, suivant.mois))
}
