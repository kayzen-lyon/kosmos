import { z } from "zod"

export const KpSchema = z.array(z.object({ time_tag: z.string(), kp: z.number(), observed: z.string() }))

export interface MesureKp {
  date: Date
  kp: number
  prevu: boolean
}

export interface Aurores {
  /** Dernière valeur mesurée (ou estimée) de l'indice Kp planétaire. */
  actuel: MesureKp | null
  /** Valeur la plus forte prévue dans les 24 prochaines heures. */
  maxPrevu: MesureKp | null
  /** Trois jours passés et trois jours à venir, par tranches de 3 heures. */
  serie: MesureKp[]
}

const H24 = 24 * 3600 * 1000

export function analyserKp(rep: z.infer<typeof KpSchema>, maintenant: Date): Aurores {
  const serie = rep
    .map((r) => ({
      // Les dates NOAA sont en temps universel, sans le suffixe « Z ».
      date: new Date(/Z$/.test(r.time_tag) ? r.time_tag : `${r.time_tag}Z`),
      kp: r.kp,
    }))
    // « estimated » désigne une estimation rapide de la NOAA : comptée comme une mesure seulement pour le passé.
    .map((m, i) => ({ ...m, prevu: rep[i].observed === "predicted" || m.date > maintenant }))
  const mesures = serie.filter((m) => !m.prevu && m.date <= maintenant)
  const aVenir = serie.filter(
    (m) => m.prevu && m.date.getTime() + 3 * 3600 * 1000 > maintenant.getTime() && m.date.getTime() < maintenant.getTime() + H24,
  )
  const maxPrevu = aVenir.length ? aVenir.reduce((a, b) => (b.kp > a.kp ? b : a)) : null
  const debut = maintenant.getTime() - 3 * H24
  return {
    actuel: mesures.at(-1) ?? null,
    maxPrevu,
    serie: serie.filter((m) => m.date.getTime() >= debut),
  }
}

/** Heure (0 à 23) à Paris. */
export const heureParis = (d: Date) =>
  Number(
    new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", hour: "numeric", hourCycle: "h23" })
      .formatToParts(d)
      .find((p) => p.type === "hour")?.value,
  )

/** Échelle G des tempêtes géomagnétiques de la NOAA : Kp 5 = G1 … Kp 9 = G5. */
export const echelleG = (kp: number) => (kp >= 5 ? `G${Math.min(5, Math.floor(kp) - 4)}` : null)

/** Pôle nord géomagnétique (modèle IGRF, 2025), arrondi au dixième de degré. */
const POLE = { latitude: 80.7, longitude: -72.7 }
const rad = Math.PI / 180

/** Latitude géomagnétique (modèle du dipôle) : c'est elle, plus que la latitude, qui dit si les aurores descendent jusqu'à un lieu. */
export function latitudeMagnetique(latitude: number, longitude: number): number {
  const s =
    Math.sin(latitude * rad) * Math.sin(POLE.latitude * rad) +
    Math.cos(latitude * rad) * Math.cos(POLE.latitude * rad) * Math.cos((longitude - POLE.longitude) * rad)
  return Math.asin(s) / rad
}

/**
 * Kp à partir duquel des aurores deviennent possibles, basses sur l'horizon, depuis un lieu.
 * Le bord de l'ovale auroral descend d'environ 2° de latitude géomagnétique par point de Kp (66,5° à Kp 0) ;
 * on le voit encore à environ 2,5° de distance. Réglé pour retrouver Kp 8 à Lyon (tempêtes de mai et d'octobre 2024).
 */
export const kpNecessaire = (latitude: number, longitude: number) =>
  Math.round((64 - Math.abs(latitudeMagnetique(latitude, longitude))) / 2.04)

function niveau(kp: number) {
  if (kp >= 8) return "Tempête sévère"
  if (kp >= 7) return "Forte tempête"
  if (kp >= 5) return "Tempête"
  if (kp >= 4) return "Agité"
  return "Calme"
}

/** Ce que l'indice Kp veut dire pour un observateur à un endroit donné. */
export function lectureAurores(kp: number, lieu: { nom: string; latitude: number; longitude: number }): { niveau: string; texte: string } {
  const besoin = kpNecessaire(lieu.latitude, lieu.longitude)
  const horizon = latitudeMagnetique(lieu.latitude, lieu.longitude) >= 0 ? "nord" : "sud"
  if (besoin > 11) return { niveau: niveau(kp), texte: `Jamais d'aurores à cette latitude : depuis ${lieu.nom}, l'ovale auroral reste toujours trop loin.` }
  if (besoin > 9)
    return {
      niveau: niveau(kp),
      texte: `Presque jamais d'aurores à ${lieu.nom} : seules les tempêtes exceptionnelles (Kp 9, comme en mai 2024) en ont montré aussi loin du pôle, surtout en photo.`,
    }
  if (kp >= besoin)
    return {
      niveau: niveau(kp),
      texte: `Des aurores peuvent être visibles depuis ${lieu.nom}, basses sur l'horizon ${horizon}, loin des lumières de la ville.`,
    }
  if (kp >= besoin - 1)
    return { niveau: niveau(kp), texte: `Aurores possibles un peu plus près du pôle. Depuis ${lieu.nom}, il faudrait un Kp de ${besoin} : à surveiller.` }
  return { niveau: niveau(kp), texte: `Rien à voir depuis ${lieu.nom} : il faudrait un Kp d'au moins ${besoin}.` }
}

/** Indice Kp observé et prévu par le Space Weather Prediction Center de la NOAA, cache de 30 minutes. */
export async function fetchAurores(maintenant = new Date()): Promise<Aurores | null> {
  try {
    const res = await fetch("https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json", {
      next: { revalidate: 1800 },
      signal: AbortSignal.timeout(15_000),
    })
    if (!res.ok) return null
    const parsed = KpSchema.safeParse(await res.json())
    return parsed.success ? analyserKp(parsed.data, maintenant) : null
  } catch {
    return null
  }
}
