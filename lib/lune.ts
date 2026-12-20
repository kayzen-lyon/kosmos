import { z } from "zod"
import { AU_KM } from "./units"
import { LYON } from "./ciel-ce-soir"

/* ───────────── Éphémérides physiques (IMCCE Miriade) ───────────── */

const LignePhysique = z.object({
  Date: z.string(),
  "SEP long": z.number(),
  "SEP lat": z.number(),
  "SSP long": z.number(),
  "SSP lat": z.number(),
  NP: z.number(),
  Phase: z.number(),
  "App. Radius": z.number(),
  Dobs: z.number(),
  "V Mag": z.number().nullable().optional(),
})
export const PhysiqueSchema = z.object({ data: z.array(LignePhysique).min(1) })

/** Point de la surface lunaire, en degrés : longitude comptée vers l'est (-180 à 180), latitude. */
export interface PointLunaire {
  lon: number
  lat: number
}

export interface EtatLune {
  date: string
  /** Point de la Lune vu au centre du disque depuis Lyon : sa différence avec (0, 0) est la libration. */
  centre: PointLunaire
  /** Point de la Lune où le Soleil est au zénith : il fixe le côté éclairé. */
  soleil: PointLunaire
  /** Angle de position du pôle nord lunaire, en degrés, compté depuis le nord céleste vers l'est. */
  anglePole: number
  /** Angle de phase en degrés (0 = pleine lune, 180 = nouvelle lune). */
  anglePhase: number
  fraction: number
  /** Rayon apparent en secondes d'arc. */
  rayonApparent: number
  distanceKm: number
  magnitude: number | null
}

/** Ramène une longitude dans l'intervalle -180 à 180. */
export const lon180 = (l: number) => ((((l + 180) % 360) + 360) % 360) - 180

export const versEtats = (rep: z.infer<typeof PhysiqueSchema>): EtatLune[] =>
  rep.data.map((l) => ({
    date: new Date(/Z$/.test(l.Date) ? l.Date : `${l.Date}Z`).toISOString(),
    centre: { lon: lon180(l["SEP long"]), lat: l["SEP lat"] },
    soleil: { lon: lon180(l["SSP long"]), lat: l["SSP lat"] },
    anglePole: l.NP,
    anglePhase: l.Phase,
    fraction: (1 + Math.cos((l.Phase * Math.PI) / 180)) / 2,
    rayonApparent: l["App. Radius"],
    distanceKm: l.Dobs * AU_KM,
    magnitude: l["V Mag"] ?? null,
  }))

const MIRIADE_PH = "https://ssp.imcce.fr/webservices/miriade/api/ephemph.php"

/**
 * État physique de la Lune vu d'un lieu, Lyon par défaut (libration, éclairage, distance), à une date ou sur une série de dates.
 * Une date passée ou future ne change plus : le cache est long ; « maintenant » est arrondi à l'heure par l'appelant.
 */
export async function fetchEtatsLune(
  debut: Date,
  nombre = 1,
  pas = "1d",
  cache = 86400,
  /** Vu du centre de la Terre (code UAI 500) plutôt que de Lyon : distance de référence pour les super-lunes. */
  geocentrique = false,
  lieu: { latitude: number; longitude: number; altitude?: number } = LYON,
): Promise<EtatLune[] | null> {
  const params = new URLSearchParams({
    "-name": "s:Moon",
    "-ep": debut.toISOString().slice(0, 19),
    "-nbd": String(nombre),
    "-step": pas,
    "-observer": geocentrique ? "500" : `${lieu.latitude},${lieu.longitude},${lieu.altitude ?? 0}`,
    "-mime": "json",
    "-from": "Kosmos",
  })
  try {
    const res = await fetch(`${MIRIADE_PH}?${params}`, { next: { revalidate: cache }, signal: AbortSignal.timeout(15_000) })
    if (!res.ok) return null
    const parsed = PhysiqueSchema.safeParse(await res.json())
    return parsed.success ? versEtats(parsed.data) : null
  } catch {
    return null
  }
}

/* ───────────── Phases, levers et couchers (USNO) ───────────── */

export type TypePhase = "nouvelle" | "premier-quartier" | "pleine" | "dernier-quartier"

const PHASES_USNO: Record<string, TypePhase> = {
  "New Moon": "nouvelle",
  "First Quarter": "premier-quartier",
  "Full Moon": "pleine",
  "Last Quarter": "dernier-quartier",
}

export const NOM_PHASE: Record<TypePhase, string> = {
  nouvelle: "Nouvelle lune",
  "premier-quartier": "Premier quartier",
  pleine: "Pleine lune",
  "dernier-quartier": "Dernier quartier",
}

export const PhasesSchema = z.object({
  phasedata: z.array(z.object({ year: z.number(), month: z.number(), day: z.number(), time: z.string(), phase: z.string() })),
})

export interface PhaseLune {
  type: TypePhase
  /** Instant de la phase, en temps universel. */
  date: string
}

export function versPhases(rep: z.infer<typeof PhasesSchema>): PhaseLune[] {
  return rep.phasedata.flatMap((p) => {
    const type = PHASES_USNO[p.phase]
    if (!type) return []
    const [h, m] = p.time.split(":").map(Number)
    return [{ type, date: new Date(Date.UTC(p.year, p.month - 1, p.day, h, m)).toISOString() }]
  })
}

const USNO = "https://aa.usno.navy.mil/api"
const isoJour = (d: Date) => d.toISOString().slice(0, 10)

/** Les `nombre` phases principales qui suivent une date (temps universel), d'après l'USNO. */
export async function fetchPhases(depuis: Date, nombre: number, cache = 86400): Promise<PhaseLune[] | null> {
  try {
    const res = await fetch(`${USNO}/moon/phases/date?date=${isoJour(depuis)}&nump=${nombre}`, {
      next: { revalidate: cache },
      signal: AbortSignal.timeout(15_000),
    })
    if (!res.ok) return null
    const parsed = PhasesSchema.safeParse(await res.json())
    return parsed.success ? versPhases(parsed.data) : null
  } catch {
    return null
  }
}

/** Décalage de l'heure d'un fuseau sur le temps universel à une date donnée, en heures (au quart d'heure près). */
export function decalage(d: Date, fuseau: string): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: fuseau,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(d)
  const v = (t: string) => Number(parts.find((p) => p.type === t)?.value)
  const local = Date.UTC(v("year"), v("month") - 1, v("day"), v("hour"), v("minute"))
  return Math.round(((local - Math.floor(d.getTime() / 60000) * 60000) / 3600000) * 4) / 4
}

/** Décalage de l'heure de Paris sur le temps universel, en heures (1 l'hiver, 2 l'été). */
export const decalageParis = (d: Date) => decalage(d, "Europe/Paris")

export const JourSchema = z.object({
  properties: z.object({
    data: z.object({ moondata: z.array(z.object({ phen: z.string(), time: z.string() })) }),
  }),
})

export interface JourLune {
  /** Heures locales « HH:MM », ou null si le phénomène n'a pas lieu ce jour-là. */
  lever: string | null
  passage: string | null
  coucher: string | null
}

export function versJour(rep: z.infer<typeof JourSchema>): JourLune {
  const t = (phen: string) => rep.properties.data.moondata.find((m) => m.phen === phen)?.time ?? null
  return { lever: t("Rise"), passage: t("Upper Transit"), coucher: t("Set") }
}

/** Lever, passage au méridien et coucher de la Lune pour un jour donné (heure du lieu, Lyon par défaut), d'après l'USNO. */
export async function fetchJourLune(
  jourLocal: string,
  lieu: { latitude: number; longitude: number; fuseau: string } = { ...LYON, fuseau: "Europe/Paris" },
): Promise<JourLune | null> {
  // L'USNO applique les règles d'heure d'été américaines : on lui donne donc le décalage exact du lieu ce jour-là.
  const tz = decalage(new Date(`${jourLocal}T12:00:00Z`), lieu.fuseau)
  try {
    const res = await fetch(`${USNO}/rstt/oneday?date=${jourLocal}&coords=${lieu.latitude},${lieu.longitude}&tz=${tz}&dst=false`, {
      next: { revalidate: 86400 * 30 },
      signal: AbortSignal.timeout(15_000),
    })
    if (!res.ok) return null
    const parsed = JourSchema.safeParse(await res.json())
    return parsed.success ? versJour(parsed.data) : null
  } catch {
    return null
  }
}

/* ───────────── Interprétation ───────────── */

/** Durée moyenne d'une lunaison (mois synodique), en jours. */
export const LUNAISON = 29.530589

/** Nom de la phase à partir de la fraction éclairée et du sens d'évolution. */
export function nomPhaseLune(fraction: number, croissante: boolean): string {
  if (fraction < 0.02) return "Nouvelle lune"
  if (fraction > 0.98) return "Pleine lune"
  if (Math.abs(fraction - 0.5) < 0.04) return croissante ? "Premier quartier" : "Dernier quartier"
  if (fraction < 0.5) return croissante ? "Premier croissant" : "Dernier croissant"
  return croissante ? "Gibbeuse croissante" : "Gibbeuse décroissante"
}

/**
 * La Lune croît quand le Soleil se trouve à l'est du centre du disque vu depuis la Terre
 * (longitude du point subsolaire supérieure à celle du point central, à 180° près).
 */
export const estCroissante = (e: Pick<EtatLune, "centre" | "soleil">) => lon180(e.soleil.lon - e.centre.lon) > 0

/** Âge de la Lune en jours depuis la dernière nouvelle lune. */
export const ageLune = (date: Date, derniereNouvelle: Date) => (date.getTime() - derniereNouvelle.getTime()) / 86400000

/* ───────────── Géométrie du rendu ───────────── */

export type Vec3 = [number, number, number]
/** Matrice 3 × 3 rangée par lignes : du repère de la Lune vers le repère de l'écran. */
export type Mat3 = [Vec3, Vec3, Vec3]

const rad = (d: number) => (d * Math.PI) / 180

/** Vecteur unitaire d'un point de la Lune : x vers (0°, 0°), y vers le pôle nord, z vers 90° ouest. */
export const versVecteur = ({ lon, lat }: PointLunaire): Vec3 => [
  Math.cos(rad(lat)) * Math.cos(rad(lon)),
  Math.sin(rad(lat)),
  -Math.cos(rad(lat)) * Math.sin(rad(lon)),
]

export const versPoint = ([x, y, z]: Vec3): PointLunaire => ({
  lon: (Math.atan2(-z, x) * 180) / Math.PI,
  lat: (Math.asin(Math.max(-1, Math.min(1, y))) * 180) / Math.PI,
})

const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const norm = (a: Vec3): Vec3 => {
  const n = Math.hypot(a[0], a[1], a[2])
  return [a[0] / n, a[1] / n, a[2] / n]
}

/**
 * Orientation de la Lune à l'écran, nord céleste en haut et est à gauche (comme dans le ciel) :
 * le point `centre` vient face à l'observateur (+z), puis le pôle nord lunaire est tourné de `anglePole` vers l'est.
 */
export function orientation(centre: PointLunaire, anglePole: number): Mat3 {
  const zb = versVecteur(centre)
  let yb: Vec3 = [0, 1, 0]
  const k = dot(yb, zb)
  yb = norm([yb[0] - k * zb[0], yb[1] - k * zb[1], yb[2] - k * zb[2]])
  const xb = cross(yb, zb)
  const a = rad(anglePole)
  const yw: Vec3 = [-Math.sin(a), Math.cos(a), 0]
  const xw: Vec3 = [Math.cos(a), Math.sin(a), 0]
  const zw: Vec3 = [0, 0, 1]
  // R = W · Bᵀ, avec B et W les bases en colonnes.
  const R: Mat3 = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) R[i][j] = xw[i] * xb[j] + yw[i] * yb[j] + zw[i] * zb[j]
  return R
}

export const appliquer = (R: Mat3, v: Vec3): Vec3 => [dot(R[0], v), dot(R[1], v), dot(R[2], v)]
/** Inverse d'une rotation : sa transposée. */
export const inverser = (v: Vec3, R: Mat3): Vec3 => [
  R[0][0] * v[0] + R[1][0] * v[1] + R[2][0] * v[2],
  R[0][1] * v[0] + R[1][1] * v[1] + R[2][1] * v[2],
  R[0][2] * v[0] + R[1][2] * v[1] + R[2][2] * v[2],
]
