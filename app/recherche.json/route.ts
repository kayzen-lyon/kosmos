import { codeConstellation, fichesConstellations, slugConstellation } from "@/lib/constellations"
import { ConstellationsFileSchema, MessierFileSchema, StarsFileSchema } from "@/lib/data-schemas"
import { GLOSSARY } from "@/lib/glossary"
import { OUTILS, PARCOURS } from "@/lib/nav"
import { PLANETS } from "@/lib/planets"
import { readPublicData } from "@/lib/public-data"
import { nomAffiche } from "@/lib/stars"

export const dynamic = "force-static"

/** Une entrée : [groupe, titre, sous-titre, adresse, mots-clés supplémentaires]. */
type Entree = [string, string, string, string, string?]

/** Index de la recherche globale, généré au déploiement et chargé seulement à l'ouverture de la recherche. */
export function GET() {
  const cons = readPublicData("constellations.json", ConstellationsFileSchema).constellations
  const slugDe = new Map(cons.map((c) => [c.id, slugConstellation(c)]))
  const nomDe = new Map(cons.map((c) => [c.id, c.nom]))
  const e: Entree[] = []

  for (const p of [...PARCOURS, ...OUTILS]) e.push(["Pages", p.titre, p.description, p.href])
  e.push(
    ["Pages", "Calendrier lunaire", "Les phases de la Lune mois par mois, super-lunes et éclipses.", "/lune/calendrier"],
    ["Pages", "Passages de l'ISS", "Quand voir passer la Station spatiale internationale et Tiangong.", "/ce-soir#stations"],
    ["Pages", "Atlas de la Lune", "Mers, cratères et sites d'alunissage sur un globe.", "/lune/carte"],
  )
  for (const p of PLANETS) e.push(["Planètes", p.nom, p.type === "naine" ? "Planète naine" : "Planète", `/planetes/${p.slug}`, p.nomAnglais])
  for (const f of fichesConstellations()) e.push(["Constellations", f.c.nom, f.c.latin, `/ciel/constellations/${f.slug}`, f.c.id])
  for (const m of readPublicData("messier.json", MessierFileSchema).objets) {
    const con = m.con ? codeConstellation(m.con) : null
    const ou = con ? slugDe.get(con) : undefined
    e.push([
      "Ciel profond",
      `M${m.m}${m.nom ? ` · ${m.nom}` : ""}`,
      `${m.type}${con && nomDe.has(con) ? `, ${nomDe.get(con)}` : ""}`,
      ou ? `/ciel/constellations/${ou}` : "/galaxies",
      m.ngc ?? undefined,
    ])
  }
  for (const s of readPublicData("stars.json", StarsFileSchema).etoiles) {
    if (!s[5] || !s[7]) continue
    const ou = slugDe.get(s[7])
    if (!ou) continue
    const nom = nomAffiche(s[5])
    e.push(["Étoiles", nom, `${s[6] ?? ""}${s[6] ? ", " : ""}${nomDe.get(s[7])}`, `/ciel/constellations/${ou}`, nom !== s[5] ? s[5] : undefined])
  }
  for (const g of GLOSSARY) e.push(["Glossaire", g.terme, g.definition.slice(0, 90) + (g.definition.length > 90 ? "…" : ""), `/glossaire#${g.id}`, g.variantes?.join(" ")])

  return Response.json(e, { headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" } })
}
