import { describe, expect, it } from "vitest"
import { debutMoisParis, decalerMois, evenementsDuMois, lireMois, moisArchives, planetesDuMois } from "./ciel-du-mois"
import { kpNecessaire, lectureAurores } from "./aurores"
import { fenetreSoiree } from "./ciel-ce-soir"
import { decalage } from "./lune"

describe("le ciel du mois", () => {
  it("lit et décale les mois", () => {
    expect(lireMois("2026-12")).toEqual({ annee: 2026, mois: 12 })
    expect(lireMois("2025-12")).toBeNull()
    expect(lireMois("2026-13")).toBeNull()
    expect(lireMois("decembre")).toBeNull()
    expect(decalerMois(2026, 12, 1)).toEqual({ annee: 2027, mois: 1 })
    expect(decalerMois(2026, 1, -1)).toEqual({ annee: 2025, mois: 12 })
    expect(moisArchives(new Date("2026-12-20T12:00:00Z"))).toHaveLength(13)
  })

  it("commence le mois à minuit, heure de Paris", () => {
    expect(debutMoisParis(2026, 12).toISOString()).toBe("2026-11-30T23:00:00.000Z")
    expect(debutMoisParis(2027, 7).toISOString()).toBe("2027-06-30T22:00:00.000Z")
  })

  it("trouve les rendez-vous de décembre 2026", () => {
    const titres = evenementsDuMois(2026, 12).map((e) => e.titre)
    expect(titres).toContain("Maximum des Géminides")
    expect(titres).toContain("Solstice de décembre")
    expect(titres.filter((t) => t === "Pleine lune")).toHaveLength(1)
  })

  it("place les planètes de décembre 2026 : Vénus le matin, Saturne le soir, Mercure invisible", () => {
    const p = Object.fromEntries(planetesDuMois(2026, 12).map((x) => [x.nom, x]))
    expect(p["Vénus"].moment).toBe("matin")
    expect(p["Saturne"].moment).toBe("soir")
    expect(p["Mercure"].moment).toBe("invisible")
    expect(p["Jupiter"].constellation).toBe("Leo")
  })
})

describe("le lieu choisi", () => {
  it("cale la soirée sur l'heure solaire du lieu", () => {
    const now = new Date("2026-12-20T15:00:00Z")
    expect(fenetreSoiree(now).debut.toISOString()).toBe("2026-12-20T16:00:00.000Z")
    expect(fenetreSoiree(now, -73.6).debut.toISOString()).toBe("2026-12-20T21:00:00.000Z")
    // À Nouméa, il est 2 h du matin : c'est la nuit en cours.
    expect(fenetreSoiree(now, 166.4).debut.toISOString()).toBe("2026-12-20T05:00:00.000Z")
  })

  it("donne le décalage horaire d'un fuseau", () => {
    expect(decalage(new Date("2026-12-19T12:00:00Z"), "America/Toronto")).toBe(-5)
    expect(decalage(new Date("2026-12-19T12:00:00Z"), "Pacific/Noumea")).toBe(11)
    expect(decalage(new Date("2026-12-19T12:00:00Z"), "Asia/Kolkata")).toBe(5.5)
  })

  it("dit quel Kp il faut pour voir des aurores", () => {
    expect(kpNecessaire(45.76, 4.83)).toBe(8) // Lyon : tempêtes de mai et d'octobre 2024
    expect(kpNecessaire(45.5, -73.57)).toBe(5) // Montréal, bien plus près du pôle magnétique
    expect(lectureAurores(8, { nom: "Lyon", latitude: 45.76, longitude: 4.83 }).texte).toMatch(/visibles depuis Lyon/)
    expect(lectureAurores(9, { nom: "Dakar", latitude: 14.69, longitude: -17.44 }).texte).toMatch(/Jamais/)
  })
})
