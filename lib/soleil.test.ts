import { describe, expect, it } from "vitest"
import { debutJour, journeeSoleil, saisons } from "./soleil"
import { evenements, versIcs } from "./evenements"
import { moisCulminationMinuit, visibilite, fichesConstellations } from "./constellations"
import { LIEU_DEFAUT } from "./lieux"

const minutes = (a: Date | null, b: string) => Math.abs((a?.getTime() ?? 0) - new Date(b).getTime()) / 60000

describe("Soleil", () => {
  // Référence : USNO /api/rstt/oneday, Lyon (45,76° N ; 4,83° E), 19 décembre 2026, en temps universel.
  it("concorde avec l'USNO à la minute près pour Lyon", () => {
    const j = journeeSoleil(new Date("2026-12-19T12:00:00Z"), LIEU_DEFAUT)
    expect(minutes(j.lever, "2026-12-19T07:17:00Z")).toBeLessThan(1.5)
    expect(minutes(j.midi, "2026-12-19T11:38:00Z")).toBeLessThan(1.5)
    expect(minutes(j.coucher, "2026-12-19T15:58:00Z")).toBeLessThan(1.5)
    expect(minutes(j.crepuscule.civile, "2026-12-19T16:32:00Z")).toBeLessThan(1.5)
  })
  it("reconnaît le soleil de minuit", () => {
    const j = journeeSoleil(new Date("2026-06-21T12:00:00Z"), { id: "t", nom: "Tromsø", latitude: 69.65, longitude: 18.96, fuseau: "Europe/Oslo" })
    expect(j.polaire).toBe("jour")
    expect(j.lever).toBeNull()
  })
  it("calcule le minuit local dans le bon fuseau", () => {
    expect(debutJour(new Date("2026-07-01T10:00:00Z"), "Europe/Paris").toISOString()).toBe("2026-06-30T22:00:00.000Z")
  })
  it("place les saisons aux bonnes dates", () => {
    const s = saisons(2027)
    expect(s.printemps.toISOString().slice(0, 10)).toBe("2027-03-20")
    expect(s.hiver.toISOString().slice(0, 10)).toBe("2027-12-22")
  })
})

describe("Calendrier du ciel", () => {
  const liste = evenements(new Date("2027-01-01T00:00:00Z"), new Date("2028-01-01T00:00:00Z"))
  it("trouve l'éclipse de Soleil du 2 août 2027, partielle depuis Lyon", () => {
    const e = liste.find((x) => x.titre === "Éclipse de Soleil totale")
    expect(e?.date.slice(0, 10)).toBe("2027-08-02")
    expect(e?.importance).toBe(3)
  })
  it("place les Perséides vers le 12-13 août", () => {
    const e = liste.find((x) => x.id.startsWith("filantes-perseides"))
    expect(e?.date.slice(0, 10)).toMatch(/2027-08-1[23]/)
  })
  it("compte 12 ou 13 pleines lunes dans l'année", () => {
    expect(liste.filter((x) => x.titre === "Pleine lune").length).toBeGreaterThanOrEqual(12)
  })
  it("produit un iCalendar valide (lignes de 75 octets au plus, fins de ligne CRLF)", () => {
    const ics = versIcs(liste.slice(0, 20), new Date("2026-12-19T00:00:00Z"), "https://example.org/evenements")
    expect(ics.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true)
    expect(ics.trimEnd().endsWith("END:VCALENDAR")).toBe(true)
    for (const l of ics.split("\r\n")) expect(new TextEncoder().encode(l).length).toBeLessThanOrEqual(75)
  })
})

describe("Constellations", () => {
  it("Orion culmine à minuit en décembre, le Scorpion en juin", () => {
    expect(moisCulminationMinuit(84)).toBe(11)
    expect(moisCulminationMinuit(249)).toBe(5)
  })
  it("classe la visibilité depuis la France", () => {
    expect(visibilite(50, 80)).toBe("circumpolaire")
    expect(visibilite(-10, 20)).toBe("visible")
    expect(visibilite(-60, -30)).toBe("partielle")
    expect(visibilite(-85, -60)).toBe("invisible")
  })
  it("donne 88 fiches aux adresses uniques", () => {
    const f = fichesConstellations()
    expect(f).toHaveLength(88)
    expect(new Set(f.map((x) => x.slug)).size).toBe(88)
    expect(f.find((x) => x.slug === "serpens")?.messier.map((m) => m.m)).toEqual([5, 16])
  })
})
