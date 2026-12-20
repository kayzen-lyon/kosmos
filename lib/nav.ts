export interface NavItem {
  href: string
  titre: string
  description: string
}

/** Parcours « du proche au lointain », dans l'ordre de lecture conseillé. */
export const PARCOURS: NavItem[] = [
  { href: "/lune", titre: "La Lune", description: "La Lune en ce moment, son calendrier et son atlas." },
  { href: "/systeme-solaire", titre: "Système solaire", description: "Les planètes à leur vraie position, à la date de ton choix." },
  { href: "/planetes", titre: "Planètes", description: "Une fiche pour chaque planète, avec Pluton et Cérès." },
  { href: "/ciel", titre: "Le ciel", description: "Les étoiles visibles à l'œil nu et les 88 constellations." },
  { href: "/voisinage", titre: "Voisinage", description: "Les étoiles les plus proches du Soleil, en 3D." },
  { href: "/galaxies", titre: "Galaxies", description: "Spirales, elliptiques, irrégulières… et la Voie lactée." },
  { href: "/exoplanetes", titre: "Exoplanètes", description: "Des milliers de planètes autour d'autres étoiles." },
  { href: "/echelles", titre: "Échelles", description: "De la Terre à l'Univers observable, par puissances de 10." },
]

/** « Étape 03 » : numéro d'une page dans le parcours, calculé pour rester juste quand on ajoute une étape. */
export const etape = (href: string) => `Étape ${String(PARCOURS.findIndex((p) => p.href === href) + 1).padStart(2, "0")}`

export const OUTILS: NavItem[] = [
  { href: "/en-direct", titre: "En direct", description: "Le ciel de ce soir dans ta ville, l'ISS, les aurores et les lancements." },
  { href: "/ce-soir", titre: "Observer ce soir", description: "Nuages heure par heure, passages de l'ISS et ce qu'on peut voir ce soir." },
  { href: "/ciel-du-mois", titre: "Le ciel du mois", description: "Planètes, Lune, étoiles filantes et constellations du mois, avec les archives." },
  { href: "/evenements", titre: "Calendrier du ciel", description: "Éclipses, étoiles filantes et planètes : les rendez-vous des 12 mois à venir." },
  { href: "/soleil", titre: "Le Soleil", description: "Lever, coucher, crépuscules et durée du jour pour ta ville." },
  { href: "/ciel/constellations", titre: "Les 88 constellations", description: "Une fiche par constellation : carte, étoiles, objets à voir." },
  { href: "/ciel/carte-a-imprimer", titre: "Carte du ciel à imprimer", description: "Le ciel de ta ville à la date et à l'heure choisies, noir sur blanc." },
  { href: "/ciel/etoiles-variables", titre: "Étoiles variables", description: "Algol, Mira, Delta Cephei : les prochaines dates pour ta ville." },
  { href: "/participer", titre: "Participer à la recherche", description: "Classer des galaxies, signaler un bolide, compter les étoiles." },
  { href: "/enseignants", titre: "Espace enseignants", description: "Activités corrigées à imprimer, du CM1 à la première." },
  { href: "/image-du-jour", titre: "Image du jour", description: "Une image astronomique choisie chaque jour." },
  { href: "/images-de-la-semaine", titre: "Images de la semaine", description: "Hubble, Webb et l'ESO, avec des légendes en français." },
  { href: "/asteroides", titre: "Astéroïdes proches", description: "Les astéroïdes qui passent près de la Terre cette semaine." },
  { href: "/quiz", titre: "Quiz", description: "Teste tes connaissances sur quatre niveaux." },
  { href: "/glossaire", titre: "Glossaire", description: "Les mots de l'astronomie expliqués simplement." },
  { href: "/sources", titre: "Sources", description: "Toutes les données, images et licences utilisées." },
]

export const SITE = {
  nom: "Kosmos",
  editeur: "KAYZEN",
  editeurUrl: "https://kayzen-lyon.com",
  slogan: "Explorer l'Univers, du Système solaire aux galaxies lointaines",
  description:
    "Site éducatif en français pour découvrir le Système solaire, les étoiles, les galaxies et les exoplanètes, avec des scènes 3D et des données ouvertes sourcées.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
}
