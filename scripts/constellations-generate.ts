/**
 * d3-celestial (BSD-3-Clause, © 2015 Olaf Frohn) → public/data/constellations.json
 * Tracés (constellations.lines.json) + noms français (constellations.json, champ « fr »).
 */
import { ConstellationsFileSchema } from "../lib/data-schemas"
import { download, today, writeData } from "./lib"

const BASE = "https://raw.githubusercontent.com/ofrohn/d3-celestial/master/data"

interface LinesFile {
  features: { id: string; geometry: { coordinates: [number, number][][] } }[]
}
interface NamesFile {
  features: { id: string; properties: { name: string; fr: string }; geometry: { coordinates: [number, number] } }[]
}

// d3-celestial stocke l'ascension droite en longitude [-180, 180] ; on la ramène à [0, 360[.
const ra = (lon: number) => Number((((lon % 360) + 360) % 360).toFixed(4))

async function main() {
  const lines = JSON.parse(await download(`${BASE}/constellations.lines.json`)) as LinesFile
  const names = JSON.parse(await download(`${BASE}/constellations.json`)) as NamesFile
  const byId = new Map(names.features.map((f) => [f.id, f]))

  const all = lines.features.map((f) => {
    const n = byId.get(f.id)
    if (!n) throw new Error(`Nom manquant pour ${f.id}`)
    return {
      id: f.id,
      nom: n.properties.fr || n.properties.name,
      // d3-celestial nomme le Serpent d'après l'un de ses deux morceaux (« Serpens Cauda ») : l'UAI dit « Serpens ».
      latin: f.id === "Ser" ? "Serpens" : n.properties.name,
      centre: [ra(n.geometry.coordinates[0]), n.geometry.coordinates[1]],
      lignes: f.geometry.coordinates.map((seg) => seg.map(([lon, lat]) => [ra(lon), Number(lat.toFixed(4))])),
    }
  })

  // Le Serpent (Ser) apparaît en deux morceaux (tête et queue) : on les fusionne en une seule constellation.
  const merged = new Map<string, (typeof all)[number]>()
  for (const c of all) {
    const prev = merged.get(c.id)
    if (prev) prev.lignes.push(...c.lignes)
    else merged.set(c.id, c)
  }
  const constellations = [...merged.values()]

  writeData("constellations.json", ConstellationsFileSchema, {
    meta: {
      source: "d3-celestial — Olaf Frohn",
      sourceUrl: "https://github.com/ofrohn/d3-celestial",
      licence: "BSD-3-Clause (© 2015 Olaf Frohn)",
      dateExtraction: today(),
      description: "Tracés traditionnels des 88 constellations de l'UAI et leurs noms français.",
    },
    constellations,
  })
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
