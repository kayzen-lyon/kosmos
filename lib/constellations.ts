import { ConstellationsFileSchema, MessierFileSchema, StarsFileSchema, type Constellation, type Messier } from "./data-schemas"
import { readPublicData } from "./public-data"
import { nomAffiche } from "./stars"

/** Adresse d'une fiche : nom latin en minuscules, sans espaces (« ursa-major »). */
export const slugConstellation = (c: Pick<Constellation, "latin">) =>
  c.latin
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z]+/g, "-")
    .replace(/^-|-$/g, "")

/** Le catalogue OpenNGC coupe le Serpent en deux (Se1 : la tête, Se2 : la queue) ; l'UAI n'en fait qu'une constellation, Ser. */
export const codeConstellation = (con: string) => (con === "Se1" || con === "Se2" ? "Ser" : con)

export const PC_EN_AL = 3.26156
const LATITUDE_FRANCE = 45.76 // Lyon, au centre de la France métropolitaine

export interface EtoileFiche {
  nom: string | null
  designation: string | null
  mag: number
  distanceAl: number | null
  ra: number
  dec: number
}

export interface FicheConstellation {
  c: Constellation
  slug: string
  etoiles: EtoileFiche[]
  nombreEtoiles: number
  /** Toutes ses étoiles visibles à l'œil nu, pour la carte : [ra°, dec°, magnitude]. */
  carte: [number, number, number][]
  messier: Messier[]
  /** Mois (0 = janvier) où la constellation passe au plus haut vers minuit. */
  moisMinuit: number
  visibilite: "circumpolaire" | "visible" | "partielle" | "invisible"
}

let cache: FicheConstellation[] | null = null

/** Mois où un astre d'ascension droite `ra` (degrés) culmine à minuit : le Soleil est alors à l'opposé, ra − 180°. */
export function moisCulminationMinuit(ra: number): number {
  // Le Soleil est à 0° d'ascension droite vers le 20 mars et avance d'environ 30° par mois.
  const decalage = (((ra - 180) % 360) + 360) % 360
  return Math.round(2.65 + decalage / 30) % 12
}

/** Visibilité depuis la France (latitude de Lyon), d'après les déclinaisons extrêmes des étoiles de la figure. */
export function visibilite(decMin: number, decMax: number, lat = LATITUDE_FRANCE): FicheConstellation["visibilite"] {
  if (decMin > 90 - lat) return "circumpolaire"
  if (decMin > lat - 90) return "visible"
  if (decMax > lat - 90) return "partielle"
  return "invisible"
}

/** Les 88 fiches, calculées une fois au moment de la génération des pages. */
export function fichesConstellations(): FicheConstellation[] {
  if (cache) return cache
  const cons = readPublicData("constellations.json", ConstellationsFileSchema).constellations
  const stars = readPublicData("stars.json", StarsFileSchema).etoiles
  const messier = readPublicData("messier.json", MessierFileSchema).objets
  cache = cons
    .map((c) => {
      const siennes = stars.filter((s) => s[7] === c.id).sort((a, b) => a[2] - b[2])
      const points = c.lignes.flat()
      const decs = points.length ? points.map((p) => p[1]) : [c.centre[1]]
      return {
        c,
        slug: slugConstellation(c),
        etoiles: siennes.slice(0, 8).map((s) => ({
          nom: s[5] ? nomAffiche(s[5]) : null,
          designation: s[6],
          mag: s[2],
          distanceAl: s[8] && s[8] < 100000 ? s[8] * PC_EN_AL : null,
          ra: s[0],
          dec: s[1],
        })),
        nombreEtoiles: siennes.length,
        carte: siennes.map((s) => [s[0], s[1], s[2]] as [number, number, number]),
        messier: messier.filter((m) => m.con && codeConstellation(m.con) === c.id).sort((a, b) => a.m - b.m),
        moisMinuit: moisCulminationMinuit(c.centre[0]),
        visibilite: visibilite(Math.min(...decs), Math.max(...decs)),
      }
    })
    .sort((a, b) => a.c.nom.localeCompare(b.c.nom, "fr"))
  return cache
}

export const ficheConstellation = (slug: string) => fichesConstellations().find((f) => f.slug === slug)

export const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"]

export const SAISON_MOIS = (m: number) =>
  m === 11 || m <= 1 ? "l'hiver" : m <= 4 ? "le printemps" : m <= 7 ? "l'été" : "l'automne"

export const TEXTE_VISIBILITE: Record<FicheConstellation["visibilite"], string> = {
  circumpolaire: "Toujours au-dessus de l'horizon en France : visible toute l'année, toute la nuit.",
  visible: "Entièrement visible depuis la France, à la bonne saison.",
  partielle: "Seulement en partie visible depuis la France : sa partie sud reste sous l'horizon.",
  invisible: "Jamais visible depuis la France métropolitaine : il faut voyager dans l'hémisphère sud.",
}
