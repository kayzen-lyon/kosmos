import { describe, expect, it } from "vitest"
import { derniereMesure, lectureVent, traduireBulletin } from "./meteo-espace"

describe("météo de l'espace", () => {
  it("prend la dernière mesure du satellite actif", () => {
    const m = derniereMesure(
      [
        { time_tag: "2026-12-20T05:39:00", active: true, proton_speed: 396, proton_density: 2.1 },
        { time_tag: "2026-12-20T05:40:00", active: false, proton_speed: 999, proton_density: 9 },
      ],
      [{ time_tag: "2026-12-20T05:42:00", active: true, bt: 3.3, bz_gsm: 1.8 }],
    )!
    expect(m.vitesse).toBe(396)
    expect(m.bz).toBe(1.8)
    expect(m.date.toISOString()).toBe("2026-12-20T05:39:00.000Z")
    expect(lectureVent(m)).toMatch(/calme/)
    expect(lectureVent({ ...m, vitesse: 700, bz: -15 })).toMatch(/favorables aux aurores/)
  })

  it("traduit les bulletins courants et n'invente rien pour les autres", () => {
    const b = traduireBulletin("Space Weather Message Code: WATA20\r\n\r\nWATCH: Geomagnetic Storm Category G1 Predicted\n", "2026-12-18 14:57:31.720")!
    expect(b.type).toBe("Veille")
    expect(b.texte).toMatch(/niveau G1/)
    expect(b.date.toISOString()).toBe("2026-12-18T14:57:31.720Z")
    expect(traduireBulletin("ALERT: Geomagnetic K-index of 5\n", "2026-12-18 10:00:00")!.texte).toMatch(/orageuse/)
    expect(traduireBulletin("ALERT: Something New\n", "2026-12-18 10:00:00")!.texte).toMatch(/non traduit/)
    expect(traduireBulletin("rien d'utile", "2026-12-18 10:00:00")).toBeNull()
  })
})

import { lireCometes } from "./cometes"

describe("comètes", () => {
  it("lit les lignes du service JPL", () => {
    const c = lireCometes({
      signature: { version: "1.0" },
      data: [
        ["2026 A2", "C/2026 A2 (Bok)", "10:28*", "16:25*", "22:22", "04:37", "339.504", "+20.744", "14.0T", "1.94", "1.80", "82.52", "45.13", "-32.19"],
        ["x", "sans magnitude", "", "", "", "", "", "", null, "", "", "", "", ""],
      ],
    })
    expect(c).toEqual([{ nom: "C/2026 A2 (Bok)", magnitude: 14, distance: 1.8, observable: 277, type: "total" }])
  })
})

describe("annulations", () => {
  it("précise qu'un bulletin annulé n'est pas un nouvel événement", () => {
    expect(traduireBulletin("CANCEL WATCH: Geomagnetic Storm Category G1 Predicted\n", "2026-12-18 14:57:31")!.texte).toMatch(/^Bulletin précédent retiré/)
  })
})
