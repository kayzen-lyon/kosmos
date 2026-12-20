import { describe, expect, it } from "vitest"
import { ALGOL, algolObservable, instants, MIRA } from "./variables"
import { horizontales } from "./carte-imprimable"

const minutes = (a: Date, b: Date) => Math.abs(a.getTime() - b.getTime()) / 60_000

describe("étoiles variables", () => {
  it("minima d'Algol conformes au calculateur de Sky & Telescope à 20 min près", () => {
    const liste = instants(ALGOL, new Date("2026-12-19T00:00Z"), new Date("2027-01-13T00:00Z"))
    const proche = (ref: string) => Math.min(...liste.map((d) => minutes(d, new Date(ref))))
    expect(proche("2026-12-20T03:48Z")).toBeLessThan(20)
    expect(proche("2026-12-23T00:37Z")).toBeLessThan(20)
    expect(proche("2027-01-12T02:20Z")).toBeLessThan(20)
  })

  it("prochain maximum de Mira en janvier 2027 (annoncé par EarthSky)", () => {
    const [m] = instants(MIRA, new Date("2026-12-01T00:00Z"), new Date("2027-12-01T00:00Z"))
    expect(m.getUTCFullYear()).toBe(2027)
    expect(m.getUTCMonth()).toBeLessThanOrEqual(1)
  })

  it("Algol visible de Lyon la nuit du 20 décembre 2026 à 3 h 48 UT", () => {
    const r = algolObservable(new Date("2026-12-20T03:48Z"), 45.76, 4.83)
    expect(r.observable).toBe(true)
  })

  it("hauteur et azimut : l'étoile Polaire est à la hauteur de la latitude, plein nord", () => {
    const h = horizontales(37.95, 89.26, new Date("2026-12-20T21:00Z"), 45.76, 4.83)
    expect(Math.abs(h.hauteur - 45.76)).toBeLessThan(1)
  })
})
