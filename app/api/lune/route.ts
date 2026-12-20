import { NextResponse } from "next/server"
import { z } from "zod"
import { donneesLune } from "@/lib/lune-donnees"
import { LIEU_DEFAUT, type Lieu } from "@/lib/lieux"

const fuseauValide = (f: string) => {
  try {
    new Intl.DateTimeFormat("fr-FR", { timeZone: f })
    return true
  } catch {
    return false
  }
}

const Requete = z.object({
  date: z.string().datetime({ offset: true }),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lon: z.coerce.number().min(-180).max(180).optional(),
  fuseau: z.string().max(64).refine(fuseauValide).optional(),
})

/** Données de la Lune pour une date et un lieu choisis sur la page /lune (IMCCE et USNO interrogés côté serveur). */
export async function GET(req: Request) {
  const p = new URL(req.url).searchParams
  const parsed = Requete.safeParse({
    date: p.get("date"),
    lat: p.get("lat") ?? undefined,
    lon: p.get("lon") ?? undefined,
    fuseau: p.get("fuseau") ?? undefined,
  })
  if (!parsed.success) return NextResponse.json({ erreur: "Date ou lieu invalide." }, { status: 400 })
  const { lat, lon, fuseau } = parsed.data
  // Position arrondie au centième de degré (1 km), comme les villes proposées.
  const lieu: Lieu =
    lat === undefined || lon === undefined || !fuseau
      ? LIEU_DEFAUT
      : { id: "autre", nom: "", latitude: Math.round(lat * 100) / 100, longitude: Math.round(lon * 100) / 100, fuseau }
  const date = new Date(parsed.data.date)
  // Les deux services couvrent au moins 1900-2100.
  if (date.getUTCFullYear() < 1900 || date.getUTCFullYear() > 2100)
    return NextResponse.json({ erreur: "Choisis une date entre 1900 et 2100." }, { status: 400 })
  // Arrondi à la minute : deux visiteurs qui demandent la même minute partagent le même cache.
  date.setUTCSeconds(0, 0)
  const donnees = await donneesLune(date, lieu)
  if (!donnees) return NextResponse.json({ erreur: "Le service de l'IMCCE ne répond pas." }, { status: 503 })
  return NextResponse.json(donnees, { headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" } })
}
