import { z } from "zod"

const Heures = z.object({
  time: z.array(z.string()),
  cloud_cover: z.array(z.number().nullable()),
  cloud_cover_low: z.array(z.number().nullable()),
  cloud_cover_mid: z.array(z.number().nullable()),
  cloud_cover_high: z.array(z.number().nullable()),
})
export const OpenMeteoSchema = z.object({ hourly: Heures })

export interface HeureMeteo {
  /** Heure en temps universel, au format ISO complet. */
  date: string
  nuages: number
  bas: number
  moyens: number
  hauts: number
}

/** Position arrondie au dixième de degré (≈ 10 km) : suffisant pour la météo, et le lieu exact n'est jamais transmis. */
export const arrondir = (x: number) => Math.round(x * 10) / 10

export function versHeures(rep: z.infer<typeof OpenMeteoSchema>): HeureMeteo[] {
  const h = rep.hourly
  return h.time
    .map((t, i) => ({
      date: new Date(`${t}:00Z`).toISOString(),
      nuages: h.cloud_cover[i],
      bas: h.cloud_cover_low[i],
      moyens: h.cloud_cover_mid[i],
      hauts: h.cloud_cover_high[i],
    }))
    .filter((x): x is HeureMeteo => [x.nuages, x.bas, x.moyens, x.hauts].every((v) => typeof v === "number"))
}

/** Couverture nuageuse heure par heure sur 3 jours (Open-Meteo, données CC BY 4.0), cache d'une heure. */
export async function fetchMeteo(latitude: number, longitude: number): Promise<HeureMeteo[] | null> {
  const params = new URLSearchParams({
    latitude: String(arrondir(latitude)),
    longitude: String(arrondir(longitude)),
    hourly: "cloud_cover,cloud_cover_low,cloud_cover_mid,cloud_cover_high",
    forecast_days: "3",
    timezone: "GMT",
  })
  try {
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(15_000) })
    if (!r.ok) return null
    const p = OpenMeteoSchema.safeParse(await r.json())
    return p.success ? versHeures(p.data) : null
  } catch {
    return null
  }
}

export type Note = 1 | 2 | 3 | 4 | 5
export const NOM_NOTE: Record<Note, string> = { 1: "Mauvais", 2: "Médiocre", 3: "Correct", 4: "Bon", 5: "Excellent" }

/**
 * Qualité d'une heure pour observer le ciel profond, de 1 à 5 : les nuages comptent le plus,
 * puis l'obscurité (hauteur du Soleil) et la gêne de la Lune (éclairement et hauteur).
 */
export function noteHeure({ nuages, soleil, lune, fractionLune }: { nuages: number; soleil: number; lune: number; fractionLune: number }): { note: Note; valeur: number } {
  const ciel = Math.max(0, 1 - nuages / 100) ** 1.5
  const nuit = soleil < -18 ? 1 : soleil < -12 ? 0.75 : soleil < -6 ? 0.45 : 0
  const gene = lune > 0 ? fractionLune * 0.6 * Math.min(1, (lune + 5) / 25) : 0
  const valeur = ciel * nuit * (1 - gene)
  const note = (valeur >= 0.8 ? 5 : valeur >= 0.55 ? 4 : valeur >= 0.3 ? 3 : valeur >= 0.12 ? 2 : 1) as Note
  return { note, valeur }
}
