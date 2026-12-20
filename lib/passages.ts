import { ecfToEci, ecfToLookAngles, eciToEcf, geodeticToEcf, gstime, json2satrec, jday, propagate, sunPos, type OMMJsonObject } from "satellite.js"
import type { Omm } from "./stations"

const RAD = Math.PI / 180
const RAYON_TERRE = 6378.137
const UA_KM = 149_597_870.7

export interface Passage {
  station: string
  /** Début, maximum et fin de la partie visible du passage (station éclairée, ciel sombre, plus de 10° de hauteur). */
  debut: Date
  max: Date
  fin: Date
  hauteurMax: number
  azDebut: number
  azMax: number
  azFin: number
  /** Distance au moment du maximum, en kilomètres. */
  distance: number
  /** Magnitude estimée au maximum (plus elle est négative, plus la station brille). */
  magnitude: number
}

/** Magnitude standard (à 1 000 km, à demi éclairée), d'après les valeurs utilisées par les observateurs de satellites. */
export const MAGNITUDE_STANDARD: Record<string, number> = { ISS: -1.8, Tiangong: -0.8 }

/** Magnitude d'une station vue à `distance` km avec un angle de phase `phase` (radians), modèle de sphère diffusante. */
export function magnitude(standard: number, distance: number, phase: number) {
  const f = (Math.sin(phase) + (Math.PI - phase) * Math.cos(phase)) / Math.PI
  return standard + 5 * Math.log10(distance / 1000) - 2.5 * Math.log10(Math.max(f, 1e-4) / (1 / Math.PI))
}

/** Position du Soleil dans le même repère inertiel que SGP4 (en km). */
function soleilEci(date: Date): [number, number, number] {
  const r = sunPos(jday(date)).rsun
  return [r[0] * UA_KM, r[1] * UA_KM, r[2] * UA_KM]
}

/** La station est-elle au soleil ? Ombre de la Terre modélisée par un cylindre (écart de quelques secondes à l'entrée de l'ombre). */
export function auSoleil(sat: [number, number, number], soleil: [number, number, number]) {
  const n = Math.hypot(...soleil)
  const s = soleil.map((x) => x / n)
  const d = sat[0] * s[0] + sat[1] * s[1] + sat[2] * s[2]
  if (d > 0) return true
  const perp = Math.hypot(sat[0] - d * s[0], sat[1] - d * s[1], sat[2] - d * s[2])
  return perp > RAYON_TERRE
}

/** Hauteur du Soleil (degrés) vue de l'observateur, à partir du même modèle que la station. */
function hauteurSoleil(date: Date, lat: number, lon: number) {
  const g = gstime(date)
  const s = soleilEci(date)
  const ecf = eciToEcf({ x: s[0], y: s[1], z: s[2] }, g)
  return (ecfToLookAngles({ latitude: lat * RAD, longitude: lon * RAD, height: 0.2 }, ecf).elevation as number) / RAD
}

/**
 * Passages visibles à l'œil nu d'une station, calculés avec SGP4 (pas de 10 s).
 * Visible = station à plus de 10° de hauteur, éclairée par le Soleil, pendant que le ciel est sombre (Soleil à plus de 6° sous l'horizon).
 */
export function passagesVisibles(omm: Omm, nom: string, lat: number, lon: number, debut: Date, jours = 5): Passage[] {
  const satrec = json2satrec(omm as unknown as OMMJsonObject)
  const obs = { latitude: lat * RAD, longitude: lon * RAD, height: 0.2 }
  const res: Passage[] = []
  const pas = 10_000
  let cur: Passage | null = null
  const fin = debut.getTime() + jours * 86_400_000
  for (let t = debut.getTime(); t < fin; t += pas) {
    const date = new Date(t)
    const pv = propagate(satrec, date)
    let visible = false
    let az = 0
    let h = 0
    let dist = 0
    if (pv) {
      const p = pv.position
      const look = ecfToLookAngles(obs, eciToEcf(p, gstime(date)))
      h = (look.elevation as number) / RAD
      az = ((((look.azimuth as number) / RAD) % 360) + 360) % 360
      dist = look.rangeSat as number
      if (h >= 10) visible = hauteurSoleil(date, lat, lon) < -6 && auSoleil([p.x, p.y, p.z], soleilEci(date))
    } else if (cur === null) {
      // Pas de position (éléments trop anciens) : on avance d'une minute pour ne pas boucler pour rien.
      t += 50_000
    }
    if (visible) {
      if (!cur) cur = { station: nom, debut: date, max: date, fin: date, hauteurMax: -1, azDebut: az, azMax: az, azFin: az, distance: dist, magnitude: 0 }
      cur.fin = date
      cur.azFin = az
      if (h > cur.hauteurMax && pv) {
        // Angle de phase : entre la direction du Soleil et celle de l'observateur, vues depuis la station.
        const p = pv.position
        const o = ecfToEci(geodeticToEcf(obs), gstime(date))
        const so = soleilEci(date)
        const a = [so[0] - p.x, so[1] - p.y, so[2] - p.z]
        const b = [o.x - p.x, o.y - p.y, o.z - p.z]
        const phase = Math.acos((a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (Math.hypot(...a) * Math.hypot(...b)))
        Object.assign(cur, { max: date, hauteurMax: h, azMax: az, distance: dist, magnitude: magnitude(MAGNITUDE_STANDARD[nom] ?? -1, dist, phase) })
      }
    } else if (cur) {
      // Un passage visible de moins de 30 s n'est pas exploitable.
      if (cur.fin.getTime() - cur.debut.getTime() >= 30_000) res.push(cur)
      cur = null
    }
  }
  if (cur) res.push(cur)
  return res
}
