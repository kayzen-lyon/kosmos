import { fetchCielCeSoir } from "@/lib/ciel-ce-soir"
import { arrondir } from "@/lib/meteo"

/** Planètes et Lune visibles ce soir à l'œil nu, pour une position arrondie à 10 km : ?lat=48.9&lon=2.4 */
export async function GET(req: Request) {
  const u = new URL(req.url)
  const lat = Number(u.searchParams.get("lat"))
  const lon = Number(u.searchParams.get("lon"))
  if (!u.searchParams.get("lat") || !u.searchParams.get("lon") || !Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return Response.json({ erreur: "Position invalide." }, { status: 400 })
  }
  // Arrondi à l'heure : tous les visiteurs d'une même ville partagent le même cache.
  const maintenant = new Date(Math.floor(Date.now() / 3_600_000) * 3_600_000)
  const ciel = await fetchCielCeSoir(maintenant, { latitude: arrondir(lat), longitude: arrondir(lon) })
  if (!ciel) return Response.json({ erreur: "Le service Miriade de l'IMCCE ne répond pas." }, { status: 503 })
  return Response.json(ciel, { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=3600" } })
}
