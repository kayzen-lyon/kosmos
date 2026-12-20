import { SiderealTime } from "astronomy-engine"

const RAD = Math.PI / 180

/**
 * Hauteur et azimut (degrés, azimut compté du nord vers l'est) d'un point du ciel de coordonnées J2000.
 * La précession depuis 2000 (un tiers de degré en 2026) est négligée : invisible à l'échelle d'une carte imprimée.
 */
export function horizontales(ra: number, dec: number, date: Date, latitude: number, longitude: number) {
  const tsl = SiderealTime(date) * 15 + longitude
  const H = (tsl - ra) * RAD
  const d = dec * RAD
  const p = latitude * RAD
  const est = -Math.cos(d) * Math.sin(H)
  const nord = Math.sin(d) * Math.cos(p) - Math.cos(d) * Math.cos(H) * Math.sin(p)
  const haut = Math.sin(d) * Math.sin(p) + Math.cos(d) * Math.cos(H) * Math.cos(p)
  return { hauteur: Math.asin(Math.max(-1, Math.min(1, haut))) / RAD, azimut: ((Math.atan2(est, nord) / RAD) + 360) % 360 }
}

/**
 * Projection azimutale équidistante : le zénith au centre, l'horizon sur le cercle de rayon `rayon`.
 * Nord en haut, est à gauche, comme une carte qu'on tient au-dessus de sa tête.
 */
export function projeter(hauteur: number, azimut: number, rayon: number) {
  const r = ((90 - hauteur) / 90) * rayon
  return { x: -r * Math.sin(azimut * RAD), y: -r * Math.cos(azimut * RAD) }
}

/** Rayon d'une étoile sur la carte selon sa magnitude : les plus brillantes sont les plus grosses. */
export const rayonEtoile = (mag: number) => Math.max(0.7, 4.2 - 0.75 * mag)
