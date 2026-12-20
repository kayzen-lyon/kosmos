import { fetchOrbites } from "@/lib/stations"

/** Éléments orbitaux de l'ISS et de Tiangong (CelesTrak), pour calculer les passages dans le navigateur. */
export async function GET() {
  const orbites = await fetchOrbites()
  if (!orbites.length) return Response.json({ erreur: "Les orbites des stations sont indisponibles pour le moment." }, { status: 503 })
  return Response.json(orbites, { headers: { "Cache-Control": "public, s-maxage=21600, stale-while-revalidate=21600" } })
}
