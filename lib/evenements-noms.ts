/** Types et libellés du calendrier, sans dépendance aux calculs : importables côté navigateur. */
export type Categorie = "lune" | "saison" | "eclipse" | "planete" | "rapprochement" | "filantes"

export interface Evenement {
  id: string
  date: string
  categorie: Categorie
  titre: string
  texte: string
  /** 3 : à ne pas manquer ; 2 : intéressant ; 1 : repère. */
  importance: 1 | 2 | 3
}

export const NOM_CATEGORIE: Record<Categorie, string> = {
  lune: "Phases de la Lune",
  saison: "Saisons",
  eclipse: "Éclipses",
  planete: "Planètes",
  rapprochement: "Rapprochements",
  filantes: "Étoiles filantes",
}
