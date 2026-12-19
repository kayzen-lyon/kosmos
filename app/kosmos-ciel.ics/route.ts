import { evenements, versIcs } from "@/lib/evenements"
import { SITE } from "@/lib/nav"

export const revalidate = 86400

/** Calendrier .ics des événements importants des 12 prochains mois. */
export function GET() {
  const debut = new Date()
  debut.setUTCHours(0, 0, 0, 0)
  const liste = evenements(debut, new Date(debut.getTime() + 365 * 86400000)).filter((e) => e.importance >= 2)
  return new Response(versIcs(liste, new Date(), new URL("/evenements", SITE.url).toString()), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="kosmos-ciel.ics"',
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
    },
  })
}
