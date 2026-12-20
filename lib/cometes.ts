import { z } from "zod"

const Reponse = z.object({
  signature: z.object({ version: z.string() }),
  data: z.array(z.array(z.string().nullable())).optional(),
})

export interface Comete {
  nom: string
  magnitude: number
  /** Distance à la Terre, en unités astronomiques. */
  distance: number
  /** Durée pendant laquelle la comète est observable dans la nuit, en minutes. */
  observable: number
  /** « T » : éclat total de la chevelure ; « N » : noyau seul (la comète paraît alors plus brillante). */
  type: "total" | "noyau" | null
}

const minutes = (hhmm: string | null) => {
  const m = hhmm?.match(/^(\d+):(\d+)/)
  return m ? Number(m[1]) * 60 + Number(m[2]) : 0
}

/** Colonnes du service JPL : 1 nom complet, 5 durée observable, 8 magnitude (suivie de T ou N), 10 distance à l'observateur. */
export function lireCometes(rep: z.infer<typeof Reponse>): Comete[] {
  return (rep.data ?? [])
    .map((r) => {
      const mag = r[8]?.match(/^(-?[\d.]+)([TN])?/)
      if (!r[1] || !mag) return null
      return {
        nom: r[1],
        magnitude: Number(mag[1]),
        distance: Number(r[10]),
        observable: minutes(r[5]),
        type: mag[2] === "T" ? "total" : mag[2] === "N" ? "noyau" : null,
      } satisfies Comete
    })
    .filter((c): c is Comete => c !== null && Number.isFinite(c.magnitude))
}

/** Comètes observables la nuit indiquée depuis la position donnée, à plus de 15° de hauteur, cache de 6 h (JPL, gratuit, sans clé). */
export async function fetchCometes(date: Date, latitude: number, longitude: number): Promise<Comete[] | null> {
  const params = new URLSearchParams({
    lat: latitude.toFixed(2),
    lon: longitude.toFixed(2),
    alt: "0.2",
    "obs-time": date.toISOString().slice(0, 10),
    "sb-kind": "c",
    "vmag-max": "16",
    "elev-min": "15",
    maxoutput: "8",
    "output-sort": "vmag",
    "fmt-ra-dec": "false",
  })
  try {
    const r = await fetch(`https://ssd-api.jpl.nasa.gov/sbwobs.api?${params}`, { next: { revalidate: 21600 }, signal: AbortSignal.timeout(20_000) })
    if (!r.ok) return null
    const p = Reponse.safeParse(await r.json())
    return p.success && p.data.signature.version === "1.0" ? lireCometes(p.data) : null
  } catch {
    return null
  }
}
