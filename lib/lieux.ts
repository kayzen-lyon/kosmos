/** Lieu d'observation : les pages calculées dans le navigateur s'y adaptent (Soleil, quoi observer, constellations). */
export interface Lieu {
  id: string
  nom: string
  latitude: number
  longitude: number
  /** Fuseau horaire IANA, pour afficher les heures locales. */
  fuseau: string
}

/** Grandes villes francophones ; coordonnées du centre-ville, arrondies au centième de degré. */
export const VILLES: Lieu[] = [
  { id: "lyon", nom: "Lyon", latitude: 45.76, longitude: 4.83, fuseau: "Europe/Paris" },
  { id: "paris", nom: "Paris", latitude: 48.86, longitude: 2.35, fuseau: "Europe/Paris" },
  { id: "marseille", nom: "Marseille", latitude: 43.3, longitude: 5.37, fuseau: "Europe/Paris" },
  { id: "toulouse", nom: "Toulouse", latitude: 43.6, longitude: 1.44, fuseau: "Europe/Paris" },
  { id: "bordeaux", nom: "Bordeaux", latitude: 44.84, longitude: -0.58, fuseau: "Europe/Paris" },
  { id: "nantes", nom: "Nantes", latitude: 47.22, longitude: -1.55, fuseau: "Europe/Paris" },
  { id: "rennes", nom: "Rennes", latitude: 48.11, longitude: -1.68, fuseau: "Europe/Paris" },
  { id: "brest", nom: "Brest", latitude: 48.39, longitude: -4.49, fuseau: "Europe/Paris" },
  { id: "lille", nom: "Lille", latitude: 50.63, longitude: 3.06, fuseau: "Europe/Paris" },
  { id: "strasbourg", nom: "Strasbourg", latitude: 48.57, longitude: 7.75, fuseau: "Europe/Paris" },
  { id: "nice", nom: "Nice", latitude: 43.7, longitude: 7.27, fuseau: "Europe/Paris" },
  { id: "montpellier", nom: "Montpellier", latitude: 43.61, longitude: 3.88, fuseau: "Europe/Paris" },
  { id: "grenoble", nom: "Grenoble", latitude: 45.19, longitude: 5.72, fuseau: "Europe/Paris" },
  { id: "clermont", nom: "Clermont-Ferrand", latitude: 45.78, longitude: 3.08, fuseau: "Europe/Paris" },
  { id: "ajaccio", nom: "Ajaccio", latitude: 41.92, longitude: 8.74, fuseau: "Europe/Paris" },
  { id: "bruxelles", nom: "Bruxelles", latitude: 50.85, longitude: 4.35, fuseau: "Europe/Brussels" },
  { id: "geneve", nom: "Genève", latitude: 46.2, longitude: 6.14, fuseau: "Europe/Zurich" },
  { id: "luxembourg", nom: "Luxembourg", latitude: 49.61, longitude: 6.13, fuseau: "Europe/Luxembourg" },
  { id: "montreal", nom: "Montréal", latitude: 45.5, longitude: -73.57, fuseau: "America/Toronto" },
  { id: "quebec", nom: "Québec", latitude: 46.81, longitude: -71.21, fuseau: "America/Toronto" },
  { id: "dakar", nom: "Dakar", latitude: 14.69, longitude: -17.44, fuseau: "Africa/Dakar" },
  { id: "abidjan", nom: "Abidjan", latitude: 5.36, longitude: -4.01, fuseau: "Africa/Abidjan" },
  { id: "casablanca", nom: "Casablanca", latitude: 33.57, longitude: -7.59, fuseau: "Africa/Casablanca" },
  { id: "tunis", nom: "Tunis", latitude: 36.81, longitude: 10.18, fuseau: "Africa/Tunis" },
  { id: "pointe-a-pitre", nom: "Pointe-à-Pitre", latitude: 16.24, longitude: -61.53, fuseau: "America/Guadeloupe" },
  { id: "fort-de-france", nom: "Fort-de-France", latitude: 14.6, longitude: -61.07, fuseau: "America/Martinique" },
  { id: "cayenne", nom: "Cayenne", latitude: 4.92, longitude: -52.31, fuseau: "America/Cayenne" },
  { id: "saint-denis", nom: "Saint-Denis (La Réunion)", latitude: -20.88, longitude: 55.45, fuseau: "Indian/Reunion" },
  { id: "noumea", nom: "Nouméa", latitude: -22.27, longitude: 166.44, fuseau: "Pacific/Noumea" },
  { id: "papeete", nom: "Papeete", latitude: -17.54, longitude: -149.57, fuseau: "Pacific/Tahiti" },
]

export const LIEU_DEFAUT = VILLES[0]

/** Nom d'un lieu choisi par géolocalisation : coordonnées arrondies au dixième (environ 10 km), jamais plus précises. */
export const lieuGeolocalise = (latitude: number, longitude: number, fuseau: string): Lieu => ({
  id: "position",
  nom: "Ma position",
  latitude: Math.round(latitude * 10) / 10,
  longitude: Math.round(longitude * 10) / 10,
  fuseau,
})
