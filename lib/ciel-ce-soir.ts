import { z } from "zod"

/** Lyon, place Bellecour : latitude et longitude en degrés, altitude en mètres. */
export const LYON = { latitude: 45.758, longitude: 4.832, altitude: 170 }

/** Objets visibles à l'œil nu, dans l'ordre d'affichage. Les identifiants sont ceux du service Miriade de l'IMCCE. */
export const OBJETS_CIEL = [
  { id: "s:Moon", nom: "Lune" },
  { id: "p:Mercury", nom: "Mercure" },
  { id: "p:Venus", nom: "Vénus" },
  { id: "p:Mars", nom: "Mars" },
  { id: "p:Jupiter", nom: "Jupiter" },
  { id: "p:Saturn", nom: "Saturne" },
] as const

/** Hauteur minimale au-dessus de l'horizon pour qu'un astre soit utilement visible (immeubles, arbres, brume). */
export const HAUTEUR_MIN = 10
/** Le ciel est considéré comme noir quand le Soleil est à plus de 6° sous l'horizon (fin du crépuscule civil). */
const SOLEIL_NUIT = -6

const LigneSchema = z.object({
  Date: z.string(),
  Az: z.number(),
  H: z.number(),
  VMag: z.number().nullable().optional(),
  Phase: z.number().nullable().optional(),
})
export const MiriadeSchema = z.object({ data: z.array(LigneSchema).min(1) })

export interface Point {
  date: Date
  azimut: number
  hauteur: number
  magnitude: number | null
  /** Angle de phase en degrés : 0 = face éclairée tournée vers nous. */
  phase: number | null
}

export const versPoints = (rep: z.infer<typeof MiriadeSchema>): Point[] =>
  rep.data.map((l) => ({
    // Miriade renvoie l'heure en temps universel, sans le suffixe « Z ».
    date: new Date(/Z$/.test(l.Date) ? l.Date : `${l.Date}Z`),
    azimut: l.Az,
    hauteur: l.H,
    magnitude: l.VMag ?? null,
    phase: l.Phase ?? null,
  }))

/** Lieu d'observation pour l'IMCCE : latitude et longitude en degrés (est positif), altitude en mètres. */
export type Observateur = { latitude: number; longitude: number; altitude?: number }

/**
 * Fenêtre de la soirée observée : de 16 h à 7 h à l'heure solaire du lieu (en temps universel à Lyon), par pas d'une heure.
 * Avant 10 h, c'est la nuit qui s'achève ; ensuite, celle qui arrive.
 */
export function fenetreSoiree(maintenant: Date, longitude = LYON.longitude): { debut: Date; heures: number } {
  // Une heure de décalage par tranche de 15° de longitude.
  const decalage = Math.round(longitude / 15) * 3_600_000
  const local = new Date(maintenant.getTime() + decalage)
  const debut = new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate(), 16) - decalage)
  if (local.getUTCHours() < 10) debut.setUTCDate(debut.getUTCDate() - 1)
  return { debut, heures: 16 }
}

const DIRECTIONS = ["nord", "nord-est", "est", "sud-est", "sud", "sud-ouest", "ouest", "nord-ouest"]

/** Azimut compté depuis le nord vers l'est, en degrés. */
export const direction = (azimut: number) => DIRECTIONS[Math.round((((azimut % 360) + 360) % 360) / 45) % 8]

export interface Visibilite {
  visible: boolean
  debut: Date | null
  fin: Date | null
  /** Moment où l'astre est le plus haut pendant la nuit noire. */
  meilleur: Point | null
}

/** Heures de nuit noire où l'astre dépasse la hauteur minimale. Soleil et astre doivent avoir les mêmes dates. */
export function analyserVisibilite(soleil: Point[], astre: Point[]): Visibilite {
  const visibles = astre.filter((p, i) => soleil[i] && soleil[i].hauteur < SOLEIL_NUIT && p.hauteur >= HAUTEUR_MIN)
  if (visibles.length === 0) return { visible: false, debut: null, fin: null, meilleur: null }
  const meilleur = visibles.reduce((a, b) => (b.hauteur > a.hauteur ? b : a))
  return { visible: true, debut: visibles[0].date, fin: visibles[visibles.length - 1].date, meilleur }
}

/** Début et fin de la nuit noire dans la fenêtre, à l'heure près. */
export function nuitNoire(soleil: Point[]): { debut: Date; fin: Date } | null {
  const nuit = soleil.filter((p) => p.hauteur < SOLEIL_NUIT)
  return nuit.length ? { debut: nuit[0].date, fin: nuit[nuit.length - 1].date } : null
}

/** Fraction éclairée du disque, de 0 à 1, à partir de l'angle de phase. */
export const fractionEclairee = (phase: number) => (1 + Math.cos((phase * Math.PI) / 180)) / 2

/** La Lune est croissante quand son angle de phase diminue d'une heure à l'autre. */
export function lunePhase(points: Point[]): { fraction: number; croissante: boolean } | null {
  const avecPhase = points.filter((p) => p.phase !== null)
  if (avecPhase.length < 2) return null
  const a = avecPhase[0].phase as number
  const b = avecPhase[avecPhase.length - 1].phase as number
  return { fraction: fractionEclairee(a), croissante: b < a }
}

export function nomPhase({ fraction, croissante }: { fraction: number; croissante: boolean }): string {
  if (fraction < 0.03) return "nouvelle lune"
  if (fraction > 0.97) return "pleine lune"
  if (fraction >= 0.47 && fraction <= 0.53) return croissante ? "premier quartier" : "dernier quartier"
  if (fraction < 0.5) return croissante ? "premier croissant" : "dernier croissant"
  return croissante ? "gibbeuse croissante" : "gibbeuse décroissante"
}

const MIRIADE = "https://ssp.imcce.fr/webservices/miriade/api/ephemcc.php"

/** Éphémérides horaires d'un objet vu d'un lieu (hauteur et azimut), cache d'une heure. */
async function ephemerides(id: string, debut: Date, heures: number, lieu: Observateur): Promise<Point[] | null> {
  const params = new URLSearchParams({
    "-name": id,
    "-ep": debut.toISOString().slice(0, 19),
    "-nbd": String(heures),
    "-step": "1h",
    // Miriade attend la latitude puis la longitude (vérifié avec le temps sidéral renvoyé).
    "-observer": `${lieu.latitude},${lieu.longitude},${lieu.altitude ?? 0}`,
    "-tcoor": "5",
    "-mime": "json",
    "-from": "Kosmos",
  })
  try {
    const res = await fetch(`${MIRIADE}?${params}`, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(15_000) })
    if (!res.ok) return null
    const parsed = MiriadeSchema.safeParse(await res.json())
    return parsed.success ? versPoints(parsed.data) : null
  } catch {
    return null
  }
}

export interface AstreCeSoir {
  nom: string
  visibilite: Visibilite
  magnitude: number | null
  lune: { fraction: number; croissante: boolean } | null
}

export interface CielCeSoir {
  nuit: { debut: Date; fin: Date } | null
  astres: AstreCeSoir[]
}

/** Ce qu'on peut voir à l'œil nu ce soir au-dessus d'un lieu (Lyon par défaut). Renvoie null si le service de l'IMCCE ne répond pas. */
export async function fetchCielCeSoir(maintenant = new Date(), lieu: Observateur = LYON): Promise<CielCeSoir | null> {
  const { debut, heures } = fenetreSoiree(maintenant, lieu.longitude)
  const [soleil, ...autres] = await Promise.all([
    ephemerides("p:Sun", debut, heures, lieu),
    ...OBJETS_CIEL.map((o) => ephemerides(o.id, debut, heures, lieu)),
  ])
  if (!soleil) return null
  const astres: AstreCeSoir[] = []
  OBJETS_CIEL.forEach((o, i) => {
    const points = autres[i]
    if (!points) return
    const visibilite = analyserVisibilite(soleil, points)
    astres.push({
      nom: o.nom,
      visibilite,
      magnitude: (visibilite.meilleur ?? points[0]).magnitude,
      lune: o.id === "s:Moon" ? lunePhase(points) : null,
    })
  })
  return astres.length ? { nuit: nuitNoire(soleil), astres } : null
}
