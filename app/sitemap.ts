import type { MetadataRoute } from "next"
import { OUTILS, PARCOURS, SITE } from "@/lib/nav"
import { PLANETS } from "@/lib/planets"
import { fichesConstellations } from "@/lib/constellations"
import { moisArchives } from "@/lib/ciel-du-mois"
import { FICHES } from "@/lib/enseignants"

/** Plan du site : la date est celle de la construction, le contenu ne changeant qu'à chaque déploiement. */
export default function sitemap(): MetadataRoute.Sitemap {
  const maintenant = new Date()
  const quotidien = new Set(["/lune", "/lune/calendrier", "/en-direct", "/image-du-jour", "/asteroides", "/soleil", "/evenements", "/ce-soir", "/ciel-du-mois", "/images-de-la-semaine"])
  const entree = (href: string, priority: number): MetadataRoute.Sitemap[number] => ({
    url: new URL(href, SITE.url).toString(),
    lastModified: maintenant,
    changeFrequency: quotidien.has(href) ? "daily" : "monthly",
    priority,
  })
  return [
    entree("/", 1),
    ...PARCOURS.map((p) => entree(p.href, 0.9)),
    entree("/lune/calendrier", 0.7),
    entree("/lune/carte", 0.7),
    ...PLANETS.map((p) => entree(`/planetes/${p.slug}`, 0.7)),
    ...fichesConstellations().map((f) => entree(`/ciel/constellations/${f.slug}`, 0.6)),
    ...OUTILS.map((o) => entree(o.href, o.href === "/sources" ? 0.4 : 0.6)),
    entree("/mentions-legales", 0.2),
    entree("/confidentialite", 0.2),
    entree("/accessibilite", 0.2),
    ...moisArchives().map((m) => entree(`/ciel-du-mois/${m}`, 0.5)),
    ...FICHES.map((f) => entree(`/enseignants/${f.slug}`, 0.5)),
  ]
}
