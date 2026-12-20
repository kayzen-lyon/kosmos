# Kosmos — feuille de route

Objectif : faire de Kosmos la référence francophone gratuite pour apprendre le ciel, des planètes aux galaxies.
Étude des concurrents faite le 19 décembre 2026 (pages lues en ligne ; les points non vérifiés sont signalés).

## Ce que font les meilleurs sites

| Site | Ce qui marche | Repris dans Kosmos |
|---|---|---|
| in-the-sky.org | Lieu choisi une fois et affiché partout ; fil d'événements classés par thème, avec compte à rebours (« dans 2 jours ») | Choix de la ville partagé, calendrier du ciel avec compte à rebours |
| timeanddate.com | Calendrier des étoiles filantes à l'heure locale, avec la gêne due à la Lune ; pages Soleil très complètes | Essaims avec éclairement de la Lune, page du Soleil |
| NASA « What's Up » | Rendez-vous mensuel, archives, crédits des images | Prévu : « Le ciel du mois » (phase 2) |
| Sky & Telescope | Le ciel jour par jour, chaque semaine | Prévu : « Cette semaine dans le ciel » (phase 2) |
| Star Walk (FR) | Pages en forme de questions (« Quelles planètes voir ce soir ? »), une fiche par constellation et par étoile | 88 fiches de constellations |
| Stellarium Web | Planétarium réaliste, recherche d'objets, voyage dans le temps (non vérifié en détail) | Recherche globale ; voyage dans le temps prévu (phase 2) |
| NASA Space Place | Parcours par sujet et par type (jeux, activités), coin des enseignants | Prévu : espace enseignants et mode enfant (phase 3) |
| Stellarium, SkySafari | Mode nuit rouge pour le terrain | Mode nuit rouge sur tout le site |
| heavens-above (non vérifié) | Passages visibles de l'ISS avec heure, direction, hauteur | Prévu : passages de l'ISS et de Tiangong (phase 2) |

## Phase 1 — faite le 19 décembre 2026

- Calendrier du ciel des 12 prochains mois : éclipses (avec ce qu'on en voit depuis Lyon), oppositions, élongations de Mercure et Vénus, rapprochements, 10 essaims d'étoiles filantes, phases, saisons ; export vers l'agenda (.ics).
- Page du Soleil : lever, coucher, midi solaire, durée du jour, trois crépuscules, heure dorée, courbe de l'année, équinoxes et solstices, images du jour de la sonde SDO.
- 88 fiches de constellations : carte, étoiles les plus brillantes, objets de Messier, meilleure saison, visibilité depuis la France ; atlas classé par saison.
- Recherche globale (Ctrl+K ou « / ») : pages, planètes, constellations, objets de Messier, étoiles nommées, glossaire ; sans accents obligatoires.
- Mode nuit rouge, choix de la ville (30 villes francophones ou position arrondie à 10 km), quiz « La Lune et le ciel », 7 mots de glossaire.

## Phase 2 — observer ce soir (faite le 20 décembre 2026)

Fait : page « Observer ce soir » (`/ce-soir`) avec les points 1, 2, 3 et 7, la semaine du point 5, le voyage dans le temps (point 4), la météo de l'espace (point 6, page En direct), la page « Le ciel du mois » avec ses archives (`/ciel-du-mois`, point 5) et le choix de la ville sur les pages Lune et En direct (point 8).

1. **Prévision d'observation** pour la ville choisie : nébulosité heure par heure (Open-Meteo, gratuit, CC BY 4.0), Lune, nuit noire ; note de 1 à 5.
2. **Passages visibles de l'ISS et de Tiangong** : heure, direction, hauteur, éclat (CelesTrak + satellite.js, déjà dans le projet ; cache de 2 h exigé par CelesTrak).
3. **« Que voir ce soir ? »** : liste par instrument (œil nu, jumelles, petit télescope) triée par hauteur, avec l'échelle de Bortle.
4. **Voyage dans le temps sur la carte du ciel** : curseur et boutons ±1 h, ±1 jour, « maintenant ».
5. **Le ciel du mois** et **cette semaine** : pages générées depuis le calendrier, avec archives.
6. **Météo de l'espace** en français : vent solaire, indice Kp, alertes NOAA (point d'accès `rtsw_wind_1m.json`, l'ancien est mort).
7. **Comètes visibles** (JPL SB Observability, gratuit, sans clé).
8. Le choix de la ville étendu aux pages Lune et En direct (aujourd'hui calculées pour Lyon).

## Phase 3 — apprendre et transmettre (en cours : points 1, 3, 4, 5 et 6 faits le 20 décembre 2026)

1. Espace enseignants : fiches par niveau (cycle 3, collège, lycée), activités corrigées, fiches à imprimer.
2. Mode enfant : vocabulaire simplifié, texte plus grand, cartes « Le savais-tu ? ».
3. Planisphère à imprimer (date et lieu choisis, noir sur blanc).
4. Sciences participatives : projets Zooniverse, signaler un bolide (FRIPON, Vigie-Ciel).
5. Étoiles variables à suivre soi-même (Algol, Mira ; AAVSO VSX).
6. Images de la semaine Hubble, Webb et ESO avec légendes en français (flux RSS sous CC BY 4.0).

## Règles qui ne changent pas

- Gratuit, sans compte, sans traceur ; hébergement Vercel (offre gratuite, projet éducatif) tant que Cloudflare reste payant.
- Tout est en français, chaque chiffre a une source citée sur la page.
- Calculs vérifiés contre une référence (USNO, IMCCE) avant publication, avec un test automatique.
- Les appels aux services externes passent par le serveur, avec cache et message clair si le service est en panne (APOD et DONKI l'étaient pendant l'étude).
