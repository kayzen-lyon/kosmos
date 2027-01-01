/** Au-delà, on démarre quand même (onglet en arrière-plan, navigateur ancien). */
const ATTENTE_MAX_MS = 1_500
/** Après la première image : le dernier élément de « .apparition » ne commence à se montrer qu'à 320 ms. */
const TEXTE_VISIBLE_MS = 400

/**
 * Lance `action` une fois le texte de la page visible et le navigateur disponible : préparer la 3D occupe
 * longtemps le fil principal et retardait l'affichage. Immédiat lors d'une navigation dans le site.
 * Renvoie la fonction d'annulation.
 */
export function apresPremierAffichage(action: () => void): () => void {
  let fini = false
  let observateur: PerformanceObserver | undefined
  const minuteries: number[] = []
  const arreter = () => {
    fini = true
    observateur?.disconnect()
    minuteries.forEach((m) => window.clearTimeout(m))
  }
  const lancer = () => {
    if (fini) return
    arreter()
    action()
  }
  const quandLibre = () => {
    if ("requestIdleCallback" in window) window.requestIdleCallback(lancer, { timeout: 500 })
    else lancer()
  }

  minuteries.push(window.setTimeout(lancer, ATTENTE_MAX_MS))
  try {
    observateur = new PerformanceObserver((liste) => {
      const image = liste.getEntriesByName("first-contentful-paint")[0]
      if (!image) return
      observateur?.disconnect()
      const reste = image.startTime + TEXTE_VISIBLE_MS - performance.now()
      if (reste > 0) minuteries.push(window.setTimeout(quandLibre, reste))
      else quandLibre()
    })
    // « buffered » : l'entrée est relue si le dessin a déjà eu lieu.
    observateur.observe({ type: "paint", buffered: true })
  } catch {
    quandLibre()
  }
  return arreter
}
