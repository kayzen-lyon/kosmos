import { LIEU_DEFAUT, type Lieu } from "./lieux"
import { fetchEtatsLune, fetchJourLune, fetchPhases, type EtatLune, type JourLune, type PhaseLune } from "./lune"

export interface DonneesLune {
  etat: EtatLune
  jour: JourLune | null
  /** Dernière nouvelle lune avant la date, pour l'âge de la Lune. */
  derniereNouvelle: string | null
  /** Les quatre phases principales qui suivent la date. */
  prochaines: PhaseLune[]
}

/** Jour civil à Paris (« AAAA-MM-JJ ») d'un instant. */
export const jourParis = (d: Date) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Paris" }).format(d)

/** Jour civil (« AAAA-MM-JJ ») d'un instant dans un fuseau. */
const jourLocal = (d: Date, fuseau: string) => new Intl.DateTimeFormat("sv-SE", { timeZone: fuseau }).format(d)

/**
 * Tout ce qu'affiche la page de la Lune pour un instant et un lieu donnés, ou null si l'IMCCE ne répond pas.
 * Pour Lyon, on garde l'altitude de la place Bellecour ; ailleurs, le niveau de la mer (quelques mètres ne changent rien).
 */
export async function donneesLune(date: Date, lieu: Lieu = LIEU_DEFAUT): Promise<DonneesLune | null> {
  const avant = new Date(date.getTime() - 32 * 86400000)
  const defaut = lieu.id === LIEU_DEFAUT.id
  const [etats, jour, phases] = await Promise.all([
    defaut ? fetchEtatsLune(date, 1, "1d") : fetchEtatsLune(date, 1, "1d", 86400, false, lieu),
    defaut ? fetchJourLune(jourParis(date)) : fetchJourLune(jourLocal(date, lieu.fuseau), lieu),
    fetchPhases(avant, 12),
  ])
  if (!etats) return null
  const t = date.getTime()
  const nouvelles = (phases ?? []).filter((p) => p.type === "nouvelle" && new Date(p.date).getTime() <= t)
  return {
    etat: etats[0],
    jour,
    derniereNouvelle: nouvelles.at(-1)?.date ?? null,
    prochaines: (phases ?? []).filter((p) => new Date(p.date).getTime() > t).slice(0, 4),
  }
}
