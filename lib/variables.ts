import { Body, Equator, Horizon, Observer } from "astronomy-engine"
import { horizontales } from "./carte-imprimable"

const JOUR = 86_400_000
/** Jour julien → date. */
export const depuisJourJulien = (jj: number) => new Date((jj - 2440587.5) * JOUR)

/**
 * Éphémérides des étoiles variables suivies.
 * Algol : minimum du 2 janvier 2025 à 7 h 53 UT et période du RASC Observer's Handbook 2025 (les éléments du GCVS, de 1983,
 * ont pris plus d'une heure de retard). Mira et Delta Cephei : époque et période du GCVS 5.1.
 */
export const ALGOL = { ra: 47.0422, dec: 40.9556, epoque: Date.UTC(2025, 0, 2, 7, 53), periode: 2.867321 }
export const DELTA_CEP = { epoque: depuisJourJulien(2455479.905).getTime(), periode: 5.366208 }
export const MIRA = { epoque: depuisJourJulien(2458456).getTime(), periode: 328.8 }

/** Instants des événements périodiques (minimum, maximum) entre deux dates. */
export function instants(e: { epoque: number; periode: number }, debut: Date, fin: Date): Date[] {
  const p = e.periode * JOUR
  const res: Date[] = []
  for (let t = e.epoque + Math.ceil((debut.getTime() - e.epoque) / p) * p; t < fin.getTime(); t += p) res.push(new Date(t))
  return res
}

/** Algol est observable si le Soleil est à plus de 12° sous l'horizon et l'étoile à plus de 20° de hauteur. */
export function algolObservable(date: Date, latitude: number, longitude: number) {
  const obs = new Observer(latitude, longitude, 0)
  const eq = Equator(Body.Sun, date, obs, true, true)
  const soleil = Horizon(date, obs, eq.ra, eq.dec, "normal").altitude
  const algol = horizontales(ALGOL.ra, ALGOL.dec, date, latitude, longitude).hauteur
  return { observable: soleil < -12 && algol > 20, hauteur: algol }
}
