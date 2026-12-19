import { Body, Equator, Horizon, Observer, SearchAltitude, SearchHourAngle, SearchRiseSet, Seasons } from "astronomy-engine"
import type { Lieu } from "./lieux"

export const observateur = (l: Pick<Lieu, "latitude" | "longitude">) => new Observer(l.latitude, l.longitude, 0)

export interface JourneeSoleil {
  lever: Date | null
  coucher: Date | null
  midi: Date
  hauteurMidi: number
  /** Durée du jour en minutes (null en nuit polaire ou jour polaire). */
  duree: number | null
  aube: { civile: Date | null; nautique: Date | null; astronomique: Date | null }
  crepuscule: { civile: Date | null; nautique: Date | null; astronomique: Date | null }
  /** Heure dorée du soir : Soleil entre 6° et -4° de hauteur. */
  heureDoree: { debut: Date | null; fin: Date | null }
  polaire: "jour" | "nuit" | null
}

/** Minuit local (dans le fuseau du lieu) du jour contenant `d`. */
export function debutJour(d: Date, fuseau: string): Date {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: fuseau,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(d)
  const v = (t: string) => Number(parts.find((p) => p.type === t)?.value)
  const ecoule = ((v("hour") * 60 + v("minute")) * 60 + v("second")) * 1000
  return new Date(Math.floor((d.getTime() - ecoule) / 1000) * 1000)
}

const t = (x: { date: Date } | null) => x?.date ?? null

/** Journée du Soleil pour un lieu : lever, coucher, crépuscules, midi solaire. Calculs d'astronomy-engine (précision de l'ordre de la minute). */
export function journeeSoleil(jour: Date, lieu: Lieu): JourneeSoleil {
  const obs = observateur(lieu)
  const d0 = debutJour(jour, lieu.fuseau)
  const midi = SearchHourAngle(Body.Sun, obs, 0, d0, +1).time.date
  const lever = t(SearchRiseSet(Body.Sun, obs, +1, d0, 1))
  const coucher = t(SearchRiseSet(Body.Sun, obs, -1, d0, 1))
  const hauteurMidi = hauteur(midi, lieu).hauteur
  const alt = (dir: number, h: number) => t(SearchAltitude(Body.Sun, obs, dir, d0, 1, h))
  let duree: number | null = null
  let polaire: JourneeSoleil["polaire"] = null
  if (lever && coucher) duree = (coucher.getTime() - lever.getTime()) / 60000
  if (duree !== null && duree < 0) duree += 1440
  if (!lever && !coucher) polaire = hauteurMidi > 0 ? "jour" : "nuit"
  return {
    lever,
    coucher,
    midi,
    hauteurMidi,
    duree,
    aube: { civile: alt(+1, -6), nautique: alt(+1, -12), astronomique: alt(+1, -18) },
    crepuscule: { civile: alt(-1, -6), nautique: alt(-1, -12), astronomique: alt(-1, -18) },
    heureDoree: { debut: alt(-1, 6), fin: alt(-1, -4) },
    polaire,
  }
}

/** Hauteur et azimut (degrés, azimut compté depuis le nord vers l'est) du Soleil, réfraction comprise. */
export function hauteur(date: Date, lieu: Pick<Lieu, "latitude" | "longitude">, corps: Body = Body.Sun) {
  const obs = observateur(lieu)
  const eq = Equator(corps, date, obs, true, true)
  const h = Horizon(date, obs, eq.ra, eq.dec, "normal")
  return { hauteur: h.altitude, azimut: h.azimuth }
}

/** Durée du jour (minutes) tous les `pas` jours de l'année, avec le lever et le coucher en minutes locales. */
export function dureesAnnee(annee: number, lieu: Lieu, pas = 1): { jour: Date; duree: number; lever: number | null; coucher: number | null }[] {
  const res = []
  const local = (d: Date | null) => {
    if (!d) return null
    const p = new Intl.DateTimeFormat("en-GB", { timeZone: lieu.fuseau, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d)
    return Number(p.find((x) => x.type === "hour")?.value) * 60 + Number(p.find((x) => x.type === "minute")?.value)
  }
  for (let i = 0; i < 366; i += pas) {
    const jour = new Date(Date.UTC(annee, 0, 1 + i, 12))
    if (jour.getUTCFullYear() !== annee) break
    const j = journeeSoleil(jour, lieu)
    res.push({ jour, duree: j.duree ?? (j.polaire === "jour" ? 1440 : 0), lever: local(j.lever), coucher: local(j.coucher) })
  }
  return res
}

export interface Saisons {
  printemps: Date
  ete: Date
  automne: Date
  hiver: Date
}

/** Équinoxes et solstices (dates de l'hémisphère nord). */
export function saisons(annee: number): Saisons {
  const s = Seasons(annee)
  return { printemps: s.mar_equinox.date, ete: s.jun_solstice.date, automne: s.sep_equinox.date, hiver: s.dec_solstice.date }
}
