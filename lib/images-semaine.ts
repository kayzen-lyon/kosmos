import { z } from "zod"
import legendes from "@/data/images-semaine.json"

export type SourceImage = "eso" | "hubble" | "webb"

export const NOM_SOURCE: Record<SourceImage, string> = {
  eso: "ESO · photo de la semaine",
  hubble: "Hubble · image du mois",
  webb: "Webb · image du mois",
}

const ImageSchema = z.object({
  id: z.string().regex(/^(eso|hubble|webb)-pot[wm]\d{4}a$/),
  source: z.enum(["eso", "hubble", "webb"]),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  lien: z.string().url(),
  image: z.string().url().startsWith("https://"),
  credit: z.string().min(2),
  titre: z.string().min(1).optional(),
  legende: z.string().min(1).optional(),
  lienKosmos: z.object({ href: z.string().startsWith("/"), texte: z.string() }).optional(),
})

export type ImageSemaine = z.infer<typeof ImageSchema>

/** Images déjà légendées en français par Kosmos (adaptées des textes originaux, CC BY 4.0). */
export const LEGENDEES: ImageSemaine[] = z.array(ImageSchema).parse(legendes)

/** Flux RSS officiels : photo de la semaine de l'ESO, image du mois d'ESA/Hubble et d'ESA/Webb. */
export const FLUX: { source: SourceImage; url: string; motif: RegExp }[] = [
  { source: "eso", url: "https://www.eso.org/public/images/potw/feed/", motif: /\/images\/(potw\d{4}a)\/$/ },
  { source: "hubble", url: "https://esahubble.org/images/feed/", motif: /\/images\/(potm\d{4}a)\/$/ },
  { source: "webb", url: "https://esawebb.org/images/feed/", motif: /\/images\/(potm\d{4}a)\/$/ },
]

const balise = (bloc: string, nom: string) => new RegExp(`<${nom}>([\\s\\S]*?)</${nom}>`).exec(bloc)?.[1]?.trim()

/** Lit un flux RSS et garde les images (pas les vidéos) qui correspondent au motif de la source. */
export function lireFlux(xml: string, source: SourceImage, motif: RegExp) {
  const res: Omit<ImageSemaine, "credit">[] = []
  for (const [, bloc] of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const lien = balise(bloc, "link")
    const m = lien ? motif.exec(lien) : null
    const image = /<enclosure[^>]*url="([^"]+)"[^>]*type="image\/jpeg"/.exec(bloc)?.[1] ?? /<enclosure[^>]*type="image\/jpeg"[^>]*url="([^"]+)"/.exec(bloc)?.[1]
    const date = new Date(balise(bloc, "pubDate") ?? "")
    if (!lien || !m || !image?.startsWith("https://") || Number.isNaN(date.getTime())) continue
    res.push({ id: `${source}-${m[1]}`, source, date: date.toISOString().slice(0, 10), lien, image })
  }
  return res
}

/** Crédit exact affiché sur la page de l'image (obligatoire pour la licence CC BY 4.0). */
export function lireCredit(page: string) {
  const brut = /<div class="credit">\s*<p>([\s\S]*?)<\/p>/.exec(page)?.[1]
  if (!brut) return null
  return brut
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&#39;|&rsquo;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

const ENTETES = { "User-Agent": "Mozilla/5.0 (compatible; Kosmos/1.0; +https://kosmos.kayzen-lyon.com)" }

async function texte(url: string) {
  const r = await fetch(url, { headers: ENTETES, next: { revalidate: 21_600 }, signal: AbortSignal.timeout(8000) })
  if (!r.ok) throw new Error(`${url} : ${r.status}`)
  return r.text()
}

/**
 * Les images légendées en français, plus les plus récentes des flux qui ne le sont pas encore
 * (affichées avec leur crédit et un lien vers le texte original). Si un flux ne répond pas, on garde les images légendées.
 */
export async function fetchImagesSemaine(): Promise<{ images: ImageSemaine[]; fluxEnPanne: SourceImage[] }> {
  const connues = new Set(LEGENDEES.map((i) => i.id))
  const fluxEnPanne: SourceImage[] = []
  const nouvelles = (
    await Promise.all(
      FLUX.map(async ({ source, url, motif }) => {
        try {
          const recentes = lireFlux(await texte(url), source, motif)
            .filter((i) => !connues.has(i.id) && i.date > (LEGENDEES.find((l) => l.source === source)?.date ?? ""))
            .slice(0, 2)
          const avecCredit = await Promise.all(
            recentes.map(async (i) => {
              const credit = lireCredit(await texte(i.lien).catch(() => ""))
              return credit ? { ...i, credit } : null
            }),
          )
          return avecCredit.filter((i): i is ImageSemaine => i !== null)
        } catch {
          fluxEnPanne.push(source)
          return []
        }
      }),
    )
  ).flat()
  const images = [...nouvelles, ...LEGENDEES].sort((a, b) => b.date.localeCompare(a.date))
  return { images, fluxEnPanne }
}
