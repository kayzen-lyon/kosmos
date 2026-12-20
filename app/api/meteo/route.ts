import { arrondir, fetchMeteo } from "@/lib/meteo"

/** Prévision de nébulosité pour une position arrondie à 10 km : ?lat=45.8&lon=4.8 */
export async function GET(req: Request) {
  const u = new URL(req.url)
  const lat = Number(u.searchParams.get("lat"))
  const lon = Number(u.searchParams.get("lon"))
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return Response.json({ erreur: "Position invalide." }, { status: 400 })
  }
  const heures = await fetchMeteo(arrondir(lat), arrondir(lon))
  if (!heures) return Response.json({ erreur: "La prévision météo est indisponible pour le moment." }, { status: 503 })
  return Response.json(heures, { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=3600" } })
}
