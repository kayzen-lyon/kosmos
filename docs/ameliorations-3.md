# 150 améliorations — troisième série (19 décembre 2026)

✅ fait et vérifié dans cette série · ⏳ prévu (voir la [feuille de route](feuille-de-route.md))

Bilan : **73 faites**, 77 prévues. Les points prévus sont classés par phase ; aucun n'est présenté comme fait.

## Nouvelles fonctionnalités faites

1. ✅ Page « Le Soleil aujourd'hui » (`/soleil`).
2. ✅ Lever, midi solaire et coucher, vérifiés à la minute près contre l'USNO pour Lyon.
3. ✅ Durée du jour et écart avec la veille.
4. ✅ Hauteur et direction du Soleil en ce moment, mises à jour chaque minute.
5. ✅ Trois crépuscules (civil, nautique, astronomique) matin et soir.
6. ✅ Heure dorée du soir.
7. ✅ Courbe interactive de la durée du jour sur l'année.
8. ✅ Dates et heures des équinoxes et solstices.
9. ✅ Images du Soleil de moins d'une heure (SDO, lumière visible et ultraviolet).
10. ✅ Avertissement sur l'observation du Soleil.
11. ✅ Jour polaire et nuit polaire reconnus (soleil de minuit).
12. ✅ Choix du lieu d'observation partagé entre les pages (30 villes francophones).
13. ✅ Géolocalisation facultative, arrondie à environ 10 km, jamais envoyée à un serveur.
14. ✅ En-tête Permissions-Policy ouvert à la géolocalisation du site lui-même seulement.
15. ✅ Calendrier du ciel des 12 prochains mois (`/evenements`).
16. ✅ Phases de la Lune.
17. ✅ Équinoxes et solstices dans le calendrier.
18. ✅ Éclipses de Lune, avec la hauteur de la Lune vue de Lyon.
19. ✅ Éclipses de Soleil, avec la part du disque cachée vue de Lyon (63 % le 2 août 2027).
20. ✅ Oppositions de Mars, Jupiter, Saturne, Uranus et Neptune.
21. ✅ Plus grandes élongations de Mercure et de Vénus, matin ou soir.
22. ✅ Rapprochements de la Lune et des planètes (moins de 3°).
23. ✅ Rapprochements entre planètes (moins de 1,5°).
24. ✅ Dix essaims d'étoiles filantes, date du maximum calculée chaque année.
25. ✅ Gêne due à la Lune indiquée pour chaque essaim.
26. ✅ Filtres par catégorie et « seulement l'essentiel ».
27. ✅ Encadré « À ne pas manquer », éclipses visibles en premier.
28. ✅ Export vers l'agenda au format iCalendar (lignes repliées selon la norme).
29. ✅ Compte à rebours (« dans 12 jours ») à côté de chaque date.
30. ✅ Conseils d'observation (étoiles filantes, rapprochements, éclipses).
31. ✅ 88 fiches de constellations (`/ciel/constellations/…`).
32. ✅ Carte de chaque constellation (projection stéréographique, nord en haut, est à gauche).
33. ✅ Étoiles les plus brillantes avec magnitude et distance en années-lumière.
34. ✅ Objets de Messier de chaque constellation, avec l'instrument conseillé.
35. ✅ Mois où chaque constellation culmine à minuit.
36. ✅ Visibilité depuis la France (toute l'année, visible, en partie, jamais).
37. ✅ Navigation d'une constellation à la suivante.
38. ✅ Atlas des constellations classé par saison.
39. ✅ Liens vers les fiches depuis la page « Le ciel ».
40. ✅ Recherche globale (Ctrl+K ou touche « / »).
41. ✅ Recherche sans accents (« betelgeuse » trouve Bételgeuse).
42. ✅ Index de recherche statique, chargé seulement à l'ouverture (préchargé au survol du bouton).
43. ✅ Recherche dans les pages, planètes, constellations, objets de Messier, étoiles nommées et glossaire.
44. ✅ Mode nuit rouge sur tout le site, scènes 3D comprises.
45. ✅ Mode nuit appliqué avant le premier affichage (pas d'éclair blanc).
46. ✅ Mode nuit gardé d'une page et d'une visite à l'autre.
47. ✅ Quatrième niveau de quiz : « La Lune et le ciel » (10 questions sourcées).
48. ✅ Sept mots ajoutés au glossaire (crépuscule, éclipse, lunaison, étoile filante, radiant, opposition, tache solaire).

## Améliorations techniques et visuelles faites

49. ✅ Numéros d'étape calculés : ils étaient faux sur sept pages depuis l'ajout de la Lune.
50. ✅ Libellés cachés des composants traduits en français (« Fermer », « Diapositive suivante »…).
51. ✅ Résultat de recherche sélectionné lisible (fond discret au lieu du cyan plein).
52. ✅ Nom latin du Serpent corrigé (« Serpens », pas « Serpens Cauda »).
53. ✅ Objets M5 et M16 rattachés au Serpent (le catalogue le coupe en deux).
54. ✅ Titres sans répétition quand le nom français est le nom latin (« Orion »).
55. ✅ Plan du site : 91 adresses nouvelles.
56. ✅ Menu « Outils » : Calendrier du ciel, Le Soleil, Les 88 constellations.
57. ✅ Fil d'Ariane structuré (JSON-LD) et métadonnées propres à chaque nouvelle page.
58. ✅ Sources citées : SDO (NASA), IMO ; usage d'astronomy-engine mis à jour.
59. ✅ 11 tests unitaires nouveaux, avec des valeurs de référence USNO.
60. ✅ Tests du navigateur : 4 pages et 3 scénarios (recherche, mode nuit, agenda).
61. ✅ Bouton de recherche : nom accessible identique au texte visible (relevé par axe sur toutes les pages).
62. ✅ Champ de recherche de la carte du ciel : attribut `aria-controls` posé seulement quand la liste existe.
63. ✅ Page du calendrier allégée de 132 à 108 ko : les calculs restent sur le serveur.

## Phase 2 — observer ce soir

64. ✅ Prévision de nébulosité heure par heure (Open-Meteo), position arrondie à 10 km.
65. ✅ Note « nuit favorable » de 1 à 5 (nuages, Lune, nuit noire).
66. ✅ Passages visibles de l'ISS et de Tiangong, comparés à heavens-above (écart de quelques secondes).
67. ⏳ Carte du ciel de chaque passage.
68. ✅ Page « Que voir ce soir ? » par instrument, pour trois moments de la nuit.
69. ⏳ Simulation de l'échelle de Bortle sur la carte du ciel (l'explication est faite sur « Observer ce soir »).
70. ✅ Voyage dans le temps sur la carte du ciel (date et heure, ±1 h, ±1 jour), avec l'horizon, les points cardinaux et la couleur du ciel selon l'heure, pour la ville choisie.
71. ⏳ Bouton « voir ce ciel » depuis chaque événement du calendrier.
72. ✅ Page « Le ciel du mois », générée et archivée.
73. ✅ « Cette semaine dans le ciel », en bas de la page « Observer ce soir ».
74. ✅ Météo de l'espace : vent solaire, champ magnétique, indice Kp, bulletins NOAA des 48 dernières heures en français.
75. ✅ Comètes visibles ce soir (JPL SB Observability), avec un message clair quand aucune n'est assez brillante.
76. ✅ Choix de la ville étendu aux pages Lune et En direct.
77. ⏳ Calendrier du ciel recalculé pour la ville choisie.
78. ⏳ Occultations d'étoiles brillantes par la Lune.
79. ⏳ Lune près des amas (Pléiades, Ruche).
80. ⏳ Hauteur du radiant au fil de la nuit pour chaque essaim.
81. ⏳ Note de visibilité de chaque essaim (Lune, radiant, heure).
82. ⏳ « Qui est le plus proche de la Terre en ce moment ? »
83. ⏳ Distances des planètes à la Terre sur l'année.
84. ⏳ Rétrogradations des planètes expliquées et datées.
85. ⏳ Heure solaire et heure légale expliquées sur la page du Soleil.
86. ⏳ Équation du temps et analemme.
87. ⏳ Nombre de taches solaires et cycle solaire (NOAA).
88. ⏳ Alertes aurores pour la France.
89. ⏳ Mode boussole sur téléphone (orientation de l'appareil).
90. ⏳ Liste des prochains lancements avec visibilité depuis la France.

## Phase 3 — apprendre et transmettre

91. ⏳ Espace enseignants.
92. ⏳ Fiches par niveau : cycle 3, collège, lycée.
93. ⏳ Activités corrigées à imprimer.
94. ⏳ Liens avec les programmes scolaires français.
95. ⏳ Mode enfant (vocabulaire simplifié, texte plus grand).
96. ⏳ Cartes « Le savais-tu ? ».
97. ⏳ Mini-jeu : retrouver une constellation sur la carte.
98. ⏳ Quiz par constellation.
99. ⏳ Score cumulé et badges, gardés dans le navigateur.
100. ⏳ Planisphère à imprimer pour la date et le lieu choisis.
101. ⏳ Carte du ciel du soir à imprimer.
102. ⏳ Page « Participer » : projets Zooniverse.
103. ⏳ Signaler un bolide (FRIPON, Vigie-Ciel).
104. ⏳ Étoiles variables à suivre (Algol, Mira).
105. ⏳ Images de la semaine Hubble, Webb et ESO, légendées en français.
106. ⏳ Fiches des étoiles les plus brillantes.
107. ⏳ Fiches des 110 objets de Messier, avec image.
108. ⏳ Mythologie de chaque constellation, sourcée.
109. ⏳ Astéroïdes à surveiller (Sentry, échelles de Turin et Palerme).
110. ⏳ Bolides observés (JPL Fireball) sur une carte.
111. ⏳ Échelle « si la Lune faisait un pixel ».
112. ⏳ Histoire de l'astronomie : frise chronologique.
113. ⏳ Missions spatiales en cours, par agence (CNES, ESA, CNSA, ISRO…).
114. ⏳ Glossaire illustré (schémas).
115. ⏳ Lecture audio des pages.
116. ⏳ Version imprimable propre de chaque page.

## Qualité technique et visuelle à venir

117. ⏳ Image de partage générée pour chaque fiche de constellation et chaque événement.
118. ⏳ Données structurées Event pour les événements du calendrier.
119. ⏳ Données structurées FAQ sur les pages en questions.
120. ⏳ Carte de constellation agrandissable en plein écran.
121. ⏳ Limites officielles des constellations sur les cartes.
122. ⏳ Noms des étoiles de magnitude 3 et plus sur les cartes.
123. ⏳ Recherche : historique des dernières recherches.
124. ⏳ Recherche : objets du ciel profond hors Messier (Caldwell).
125. ⏳ Recherche : raccourci affiché selon le système (⌘ K sur Mac).
126. ⏳ Mode nuit : réglage de l'intensité et raccourci clavier.
127. ⏳ Choix du lieu : recherche de n'importe quelle commune.
128. ⏳ Choix du lieu affiché en permanence dans l'en-tête.
129. ⏳ Page du Soleil : choix de la date.
130. ⏳ Page du Soleil : tableau mensuel à imprimer.
131. ⏳ Calendrier du ciel : vue grille par mois.
132. ⏳ Calendrier du ciel : abonnement à l'agenda (adresse qui se met à jour).
133. ⏳ Calendrier du ciel : choix des catégories exportées.
134. ⏳ Mise en cache hors ligne des pages consultées (application installable).
135. ⏳ Test de non-régression visuelle des pages clés.
136. ⏳ Mesure des Core Web Vitals sur le site en ligne.
137. ⏳ Budget de poids par page vérifié à chaque construction.
138. ⏳ Images AVIF pour les textures des planètes.
139. ⏳ Polices réduites aux caractères utilisés.
140. ⏳ Audit d'accessibilité complet (clavier, lecteur d'écran, zoom 200 %).
141. ⏳ Contraste vérifié en mode nuit.
142. ⏳ Animation d'apparition des cartes respectant « réduire les animations ».
143. ⏳ Message clair quand un service externe est en panne, sur chaque page concernée.
144. ⏳ Tableau de bord interne de l'état des services externes.
145. ⏳ Tests des calculs contre l'IMCCE pour plusieurs villes.
146. ⏳ Mise à jour annuelle vérifiée de la table des essaims (IMO).
147. ⏳ Page « Méthode » : comment chaque chiffre est calculé.
148. ⏳ Version anglaise, plus tard, sans toucher au français.
149. ⏳ Mise à jour de la page d'accueil avec les nouveaux outils.
150. ⏳ Mise à jour du prompt et de la feuille de route après chaque phase.
