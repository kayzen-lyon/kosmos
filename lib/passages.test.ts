import { describe, expect, it } from "vitest"
import omm from "./fixtures/iss-omm-2026-12-19.json"
import { passagesVisibles } from "./passages"
import { noteHeure, versHeures } from "./meteo"
import { ciblesA, instrument, nuitQuiVient } from "./ce-soir"
import { LIEU_DEFAUT } from "./lieux"
import { OmmSchema } from "./stations"

describe("passages de l'ISS", () => {
  // Orbite CelesTrak du 19 décembre 2026, comparée aux passages de heavens-above pour Lyon (45,758 N ; 4,832 E).
  const passages = passagesVisibles(OmmSchema.parse(omm), "ISS", 45.758, 4.832, new Date("2026-12-19T00:00:00Z"), 8)

  it("trouve les mêmes passages que heavens-above", () => {
    expect(passages).toHaveLength(12)
  })

  it("donne l'heure et la hauteur du maximum à quelques secondes et degrés près", () => {
    const p = passages.find((x) => x.max.toISOString().startsWith("2026-12-25T06:3"))
    expect(p).toBeDefined()
    // heavens-above : maximum à 06:30:39 UTC, 70° de hauteur, magnitude −3,7.
    expect(Math.abs(p!.max.getTime() - Date.parse("2026-12-25T06:30:39Z"))).toBeLessThan(30_000)
    expect(p!.hauteurMax).toBeGreaterThan(67)
    expect(p!.hauteurMax).toBeLessThan(73)
    expect(p!.magnitude).toBeGreaterThan(-4.3)
    expect(p!.magnitude).toBeLessThan(-3.2)
  })

  it("ne garde que les passages au crépuscule ou à l'aube", () => {
    for (const p of passages) expect([4, 5, 6]).toContain(p.debut.getUTCHours())
  })
})

describe("météo et note de la nuit", () => {
  it("lit la réponse d'Open-Meteo en temps universel et ignore les heures sans valeur", () => {
    const h = versHeures({
      hourly: { time: ["2026-12-19T20:00", "2026-12-19T21:00"], cloud_cover: [10, null], cloud_cover_low: [0, 1], cloud_cover_mid: [5, 1], cloud_cover_high: [10, 1] },
    })
    expect(h).toEqual([{ date: "2026-12-19T20:00:00.000Z", nuages: 10, bas: 0, moyens: 5, hauts: 10 }])
  })

  it("note 5 un ciel noir sans nuages ni Lune, 1 un ciel couvert", () => {
    expect(noteHeure({ nuages: 0, soleil: -30, lune: -20, fractionLune: 1 }).note).toBe(5)
    expect(noteHeure({ nuages: 100, soleil: -30, lune: -20, fractionLune: 0 }).note).toBe(1)
    expect(noteHeure({ nuages: 0, soleil: 5, lune: -20, fractionLune: 0 }).note).toBe(1)
  })

  it("baisse la note quand la pleine Lune est haute", () => {
    const sans = noteHeure({ nuages: 0, soleil: -30, lune: -10, fractionLune: 1 }).valeur
    const avec = noteHeure({ nuages: 0, soleil: -30, lune: 50, fractionLune: 1 }).valeur
    expect(avec).toBeLessThan(sans * 0.5)
  })
})

describe("ce qu'on voit ce soir", () => {
  it("couvre la nuit du coucher au lever du Soleil", () => {
    const n = nuitQuiVient(new Date("2026-12-19T12:00:00Z"), LIEU_DEFAUT)!
    // Lyon le 19 décembre : coucher vers 15 h 58 UTC, lever vers 7 h 17 UTC (USNO).
    expect(n.coucher.toISOString().slice(0, 13)).toBe("2026-12-19T15")
    expect(n.lever.toISOString().slice(0, 13)).toBe("2026-12-20T07")
    expect(n.heures.length).toBeGreaterThan(14)
  })

  it("range les objets par instrument", () => {
    expect(instrument(3.4, 180)).toBe("oeil")
    expect(instrument(4.2, 180)).toBe("jumelles")
    expect(instrument(9, 5)).toBe("telescope")
  })

  it("propose Orion en hiver et jamais un objet sous l'horizon", () => {
    const m42 = { m: 42, nom: "Nébuleuse d'Orion", type: "nébuleuse", ra: 83.82, dec: -5.39, mag: 4, dimension: 85, lien: null }
    const m13 = { m: 13, nom: null, type: "amas globulaire", ra: 250.42, dec: 36.46, mag: 5.8, dimension: 20, lien: null }
    const c = ciblesA(new Date("2026-12-19T23:00:00Z"), LIEU_DEFAUT, [m42, m13])
    expect(c.some((x) => x.id === "M42")).toBe(true)
    expect(c.some((x) => x.id === "M13")).toBe(false)
    for (const x of c) expect(x.hauteur).toBeGreaterThan(5)
  })
})
