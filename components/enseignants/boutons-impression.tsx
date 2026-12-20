"use client"

/** Deux impressions : la fiche élève (sans le corrigé, avec des lignes pour répondre) ou la fiche complète. */
export function BoutonsImpression() {
  const imprimer = (mode: "eleve" | "corrige") => {
    const html = document.documentElement
    html.dataset.impression = mode
    // Sur iPhone, print() rend la main tout de suite : on attend la fin de l'impression pour remettre la page normale.
    window.addEventListener("afterprint", () => delete html.dataset.impression, { once: true })
    window.print()
  }
  return (
    <div className="sans-impression flex flex-wrap gap-2">
      <button type="button" className="btn-action" onClick={() => imprimer("eleve")}>
        Imprimer la fiche élève
      </button>
      <button type="button" className="btn-outil" onClick={() => imprimer("corrige")}>
        Imprimer avec le corrigé
      </button>
    </div>
  )
}
