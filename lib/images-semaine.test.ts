import { describe, expect, it } from "vitest"
import { FLUX, LEGENDEES, lireCredit, lireFlux } from "./images-semaine"

const FLUX_ESO = `<rss><channel>
<item><title>A turning point</title><link>https://www.eso.org/public/videos/potw2650a/</link><pubDate>Mon, 14 Dec 2026 06:00:00 +0100</pubDate><enclosure url="https://cdn.eso.org/videos/potw2650a.m4v" length="1" type="video/x-m4v"></enclosure></item>
<item><title>CaNaPy</title><link>https://www.eso.org/public/images/potw2649a/</link><pubDate>Mon, 07 Dec 2026 06:00:00 +0100</pubDate><enclosure url="https://cdn.eso.org/images/screen/potw2649a.jpg" length="229744" type="image/jpeg"></enclosure></item>
</channel></rss>`

describe("images de la semaine", () => {
  it("lit le flux de l'ESO en ignorant les vidéos", () => {
    const eso = FLUX.find((f) => f.source === "eso")!
    expect(lireFlux(FLUX_ESO, "eso", eso.motif)).toEqual([
      { id: "eso-potw2649a", source: "eso", date: "2026-12-07", lien: "https://www.eso.org/public/images/potw2649a/", image: "https://cdn.eso.org/images/screen/potw2649a.jpg" },
    ])
  })

  it("lit le crédit exact sur la page de l'image", () => {
    expect(lireCredit('<strong>Credit:</strong> <div class="credit"><p>ESA/Webb, NASA &amp; CSA, M. Reiter</p></div>')).toBe("ESA/Webb, NASA & CSA, M. Reiter")
    expect(lireCredit("<p>rien</p>")).toBeNull()
  })

  it("chaque image légendée a un titre, une légende et un crédit, sans doublon", () => {
    expect(new Set(LEGENDEES.map((i) => i.id)).size).toBe(LEGENDEES.length)
    for (const i of LEGENDEES) {
      expect(i.titre && i.legende && i.credit).toBeTruthy()
      expect(i.id.startsWith(i.source)).toBe(true)
      expect(i.lien).toContain(i.id.split("-")[1])
    }
  })
})
