/** Fiches de l'espace enseignants : une activité par fiche, avec ses questions et leur corrigé. */

export type Niveau = "cycle-3" | "cycle-4" | "lycee"

export const NOM_NIVEAU: Record<Niveau, string> = {
  "cycle-3": "Cycle 3 (CM1, CM2, 6e)",
  "cycle-4": "Cycle 4 (5e, 4e, 3e)",
  lycee: "Lycée (première)",
}

export interface Question {
  question: string
  reponse: string
}

export interface Fiche {
  slug: string
  niveau: Niveau
  titre: string
  resume: string
  /** Thème du programme auquel la fiche se rattache (à vérifier dans la version en vigueur). */
  programme: string
  duree: string
  materiel: string[]
  /** Pages de Kosmos utilisées pendant l'activité. */
  pages: { href: string; titre: string }[]
  objectifs: string[]
  deroule: string[]
  questions: Question[]
  plusLoin?: string
}

export const FICHES: Fiche[] = [
  {
    slug: "jour-nuit-saisons",
    niveau: "cycle-3",
    titre: "Le jour, la nuit et la longueur des journées",
    resume: "Comprendre l'alternance du jour et de la nuit, puis pourquoi les journées sont plus longues en été.",
    programme: "Sciences et technologie, cycle 3 : situer la Terre dans le système solaire ; décrire ses mouvements (rotation et alternance jour-nuit, révolution et cycle des saisons).",
    duree: "2 séances de 45 minutes",
    materiel: ["Une lampe de poche ou une lampe de bureau", "Une balle ou un globe, traversé par une pique en bois", "Un ordinateur ou une tablette pour la page Le Soleil"],
    pages: [{ href: "/soleil", titre: "Le Soleil aujourd'hui" }],
    objectifs: [
      "Expliquer le jour et la nuit par la rotation de la Terre sur elle-même.",
      "Lire des heures de lever et de coucher et calculer une durée.",
      "Relier la longueur du jour à l'inclinaison de l'axe de la Terre.",
    ],
    deroule: [
      "Dans la classe sombre, la lampe joue le Soleil. Un élève fait tourner lentement la balle sur sa pique : où fait-il jour, où fait-il nuit ?",
      "Coller une gommette sur la France et suivre son passage du côté éclairé au côté sombre : c'est une journée.",
      "Sur la page Le Soleil, choisir sa ville et relever le lever, le coucher et la durée du jour. Lire la courbe de l'année.",
      "Répondre aux questions, puis mettre en commun.",
    ],
    questions: [
      {
        question: "Pourquoi fait-il jour d'un côté de la Terre et nuit de l'autre ?",
        reponse: "Le Soleil n'éclaire qu'une moitié de la Terre à la fois. En tournant sur elle-même, en 24 heures environ, la Terre fait passer chaque endroit du côté éclairé au côté sombre.",
      },
      {
        question: "À Lyon, le 21 juin 2026, le Soleil se lève à 5 h 50 et se couche à 21 h 34 (heure de Paris). Combien de temps dure le jour ?",
        reponse: "De 5 h 50 à 21 h 34, il s'écoule 15 h 44 min. La page Le Soleil donne 15 h 43 : la différence vient des secondes, arrondies dans les heures affichées.",
      },
      {
        question: "Le 21 décembre 2026, le jour ne dure plus que 8 h 40 à Lyon. Quelle est la différence avec le 21 juin ?",
        reponse: "15 h 43 − 8 h 40 = 7 h 03 : en décembre, il fait jour environ 7 heures de moins qu'en juin.",
      },
      {
        question: "Vrai ou faux : « Il fait plus chaud en été parce que la Terre est plus près du Soleil. »",
        reponse: "Faux. La Terre passe au plus près du Soleil au tout début de janvier, en plein hiver chez nous. Les saisons viennent de l'inclinaison de l'axe de la Terre (23,4°) : en été, notre hémisphère penche vers le Soleil, qui monte plus haut et reste plus longtemps dans le ciel.",
      },
      {
        question: "Vers quelles dates le jour et la nuit durent-ils à peu près 12 heures chacun, partout sur Terre ?",
        reponse: "Aux équinoxes, vers le 20 mars et le 22 ou 23 septembre. Le jour dure en fait un peu plus de 12 h (12 h 09 à Lyon), car on compte le Soleil levé dès que son bord apparaît et l'air courbe un peu sa lumière.",
      },
    ],
    plusLoin: "Refaire le relevé dans une ville du Sud (Marseille) et du Nord (Lille) le même jour : plus on va vers le nord, plus l'écart entre l'été et l'hiver est grand.",
  },
  {
    slug: "phases-de-la-lune",
    niveau: "cycle-3",
    titre: "Les phases de la Lune",
    resume: "Observer la Lune pendant deux semaines et expliquer ses changements de forme.",
    programme: "Sciences et technologie, cycle 3 : situer la Terre dans le système solaire ; la Lune, satellite de la Terre.",
    duree: "Un relevé chaque soir pendant 2 semaines, puis une séance de 45 minutes",
    materiel: ["Un carnet d'observation", "Une lampe, une balle blanche et une pique (modèle Soleil-Terre-Lune)"],
    pages: [
      { href: "/lune/calendrier", titre: "Calendrier lunaire" },
      { href: "/lune", titre: "La Lune en ce moment" },
    ],
    objectifs: [
      "Savoir que la Lune ne produit pas de lumière : elle renvoie celle du Soleil.",
      "Décrire le cycle des phases et sa durée.",
      "Expliquer les phases avec un modèle.",
    ],
    deroule: [
      "Choisir sur le calendrier lunaire une période qui commence juste après la nouvelle lune.",
      "Chaque soir, dessiner la Lune, noter l'heure et la direction. Les soirs nuageux, utiliser la page La Lune en ce moment.",
      "En classe, faire tourner la balle autour de la tête d'un élève, face à la lampe : il voit les phases défiler.",
      "Répondre aux questions.",
    ],
    questions: [
      { question: "La Lune produit-elle sa propre lumière ?", reponse: "Non. Elle est éclairée par le Soleil et nous renvoie une partie de cette lumière, comme un mur éclairé par une lampe." },
      { question: "Combien de jours séparent deux pleines lunes ?", reponse: "29 jours et demi environ (29,53 jours en moyenne)." },
      {
        question: "Entre la nouvelle lune et la pleine lune, la partie éclairée grandit-elle ou diminue-t-elle ? De quel côté est-elle, vue de France ?",
        reponse: "Elle grandit : c'est la Lune croissante. Vue de l'hémisphère nord, la partie éclairée est à droite.",
      },
      {
        question: "Pourquoi voit-on la Lune changer de forme ?",
        reponse: "La moitié de la Lune tournée vers le Soleil est toujours éclairée. En tournant autour de la Terre, la Lune nous montre une part plus ou moins grande de cette moitié éclairée.",
      },
      {
        question: "Une éclipse de Lune peut-elle avoir lieu au premier quartier ?",
        reponse: "Non. Il faut que la Terre soit exactement entre le Soleil et la Lune : cela n'arrive qu'à la pleine lune, et seulement quelques fois par an.",
      },
    ],
  },
  {
    slug: "annee-lumiere",
    niveau: "cycle-4",
    titre: "Du kilomètre à l'année-lumière",
    resume: "Utiliser la vitesse de la lumière pour mesurer les distances dans l'Univers.",
    programme: "Physique-chimie, cycle 4 : décrire la structure de l'Univers et du système solaire ; aborder les unités de distance, du kilomètre à l'année-lumière ; vitesse de la lumière.",
    duree: "1 séance de 55 minutes",
    materiel: ["Une calculatrice"],
    pages: [
      { href: "/echelles", titre: "Les échelles de l'Univers" },
      { href: "/voisinage", titre: "Notre voisinage stellaire" },
    ],
    objectifs: ["Calculer une distance à partir d'une vitesse et d'une durée.", "Utiliser l'écriture scientifique.", "Comprendre que voir loin, c'est voir dans le passé."],
    deroule: [
      "Donnée : la lumière parcourt environ 300 000 km par seconde dans le vide.",
      "Les élèves répondent aux questions 1 à 4 à la calculatrice.",
      "Sur la page Échelles, ils retrouvent les ordres de grandeur ; sur la page Voisinage, ils relèvent la distance de trois étoiles proches.",
      "Discussion finale sur la question 5.",
    ],
    questions: [
      {
        question: "Une année-lumière est la distance parcourue par la lumière en un an (365,25 jours). Calcule-la en kilomètres.",
        reponse: "Un an = 365,25 × 24 × 3 600 = 31 557 600 s. Distance = 300 000 × 31 557 600 ≈ 9,47 × 10¹² km, soit près de 9 500 milliards de km (9 461 milliards avec la vitesse exacte, 299 792 km/s).",
      },
      {
        question: "La Terre est à 150 millions de km du Soleil. Combien de temps met la lumière du Soleil pour nous parvenir ?",
        reponse: "t = d / v = 150 000 000 / 300 000 = 500 s, soit 8 min 20 s.",
      },
      { question: "Et la lumière renvoyée par la Lune, à 384 400 km ?", reponse: "384 400 / 300 000 ≈ 1,3 s." },
      {
        question: "Proxima du Centaure, l'étoile la plus proche du Soleil, est à 4,24 années-lumière. Exprime cette distance en km. Combien de temps faudrait-il pour y aller en voiture, à 130 km/h ?",
        reponse: "4,24 × 9,46 × 10¹² ≈ 4,0 × 10¹³ km (40 000 milliards de km). Durée : 4,0 × 10¹³ / 130 ≈ 3,1 × 10¹¹ heures, soit environ 35 millions d'années.",
      },
      {
        question: "La galaxie d'Andromède est à 2,5 millions d'années-lumière. Que voit-on quand on la regarde ?",
        reponse: "Sa lumière a voyagé 2,5 millions d'années avant d'arriver : on voit Andromède telle qu'elle était il y a 2,5 millions d'années. Plus on regarde loin, plus on voit le passé.",
      },
    ],
  },
  {
    slug: "systeme-solaire-a-l-echelle",
    niveau: "cycle-4",
    titre: "Le système solaire à l'échelle",
    resume: "Calculer une maquette du système solaire où le Soleil est un ballon de 30 cm.",
    programme: "Physique-chimie, cycle 4 : décrire la structure de l'Univers et du système solaire ; proportionnalité (mathématiques).",
    duree: "1 séance de 55 minutes, plus une sortie dans la cour ou le stade",
    materiel: ["Un ballon de 30 cm", "Un grain de poivre, une bille de 3 cm", "Un décamètre ou un plan de la ville"],
    pages: [
      { href: "/systeme-solaire", titre: "Système solaire" },
      { href: "/planetes", titre: "Les planètes" },
    ],
    objectifs: ["Utiliser une échelle et la proportionnalité.", "Prendre conscience du vide entre les planètes et des distances aux étoiles."],
    deroule: [
      "Données : diamètre du Soleil 1 392 700 km ; de la Terre 12 742 km ; de Jupiter 139 820 km. Distances au Soleil : Terre 149,6 millions de km, Jupiter 778,5 millions, Neptune 4 495 millions.",
      "Calculer l'échelle, puis chaque taille et chaque distance de la maquette.",
      "Dans la cour, poser le ballon et marcher jusqu'à la Terre (grain de poivre) puis vers Jupiter.",
      "Comparer avec la page Système solaire, qui montre les vraies positions des planètes à la date choisie.",
    ],
    questions: [
      { question: "Si le Soleil mesure 30 cm, combien de kilomètres réels représente 1 cm de la maquette ?", reponse: "1 392 700 / 30 ≈ 46 400 km par centimètre." },
      { question: "Quelle est la taille de la Terre sur la maquette ?", reponse: "12 742 / 46 423 ≈ 0,27 cm, soit moins de 3 mm : un grain de poivre." },
      { question: "À quelle distance du ballon faut-il poser la Terre ? Et Jupiter ?", reponse: "Terre : 149,6 millions / 46 423 ≈ 3 220 cm, soit 32 m. Jupiter (3 cm de diamètre, une bille) : 778,5 millions / 46 423 ≈ 16 800 cm, soit 168 m." },
      { question: "Et Neptune ?", reponse: "4 495 millions / 46 423 ≈ 96 800 cm, soit presque 1 km." },
      {
        question: "Sur la même maquette, à quelle distance faudrait-il placer Proxima du Centaure (4,0 × 10¹³ km) ?",
        reponse: "4,0 × 10¹³ / 46 423 ≈ 8,6 × 10⁸ cm, soit environ 8 600 km : à peu près la distance de Paris à Pékin. Le système solaire est presque vide, et les étoiles sont extraordinairement loin.",
      },
    ],
  },
  {
    slug: "mesurer-la-terre",
    niveau: "lycee",
    titre: "Mesurer la Terre comme Ératosthène",
    resume: "Refaire la mesure d'Ératosthène avec la hauteur du Soleil à midi dans deux villes de France.",
    programme: "Enseignement scientifique de première, thème « La Terre, un astre singulier » : la forme de la Terre, la mesure d'Ératosthène.",
    duree: "1 séance de 1 h 30",
    materiel: ["Une calculatrice", "Un bâton vertical et un mètre, si on veut mesurer une ombre soi-même"],
    pages: [{ href: "/soleil", titre: "Le Soleil aujourd'hui (hauteur à midi)" }],
    objectifs: ["Relier un angle et une longueur d'arc sur un cercle.", "Comprendre le raisonnement d'Ératosthène et ses hypothèses.", "Discuter la précision d'une mesure."],
    deroule: [
      "Rappel : vers 240 av. J.-C., Ératosthène note qu'à midi, le jour du solstice d'été, le Soleil éclaire le fond des puits à Syène, alors qu'à Alexandrie, plus au nord, les rayons font un angle de 7,2° avec la verticale. Il estime la distance entre les deux villes à 5 000 stades.",
      "Sur la page Le Soleil, le même jour, relever la « hauteur à midi » pour Lille, puis pour Montpellier (deux villes presque sur le même méridien).",
      "Répondre aux questions.",
    ],
    questions: [
      {
        question: "Quelle hypothèse sur les rayons du Soleil Ératosthène fait-il ? Pourquoi est-elle raisonnable ?",
        reponse: "Les rayons du Soleil arrivent parallèles entre eux sur toute la Terre. C'est raisonnable car le Soleil est très loin (150 millions de km) par rapport à la taille de la Terre.",
      },
      {
        question: "Quelle circonférence Ératosthène obtient-il, en stades ? Avec un stade de 157,5 m, en km ?",
        reponse: "7,2° est 1/50 du tour complet (360°) : la circonférence vaut 50 × 5 000 = 250 000 stades, soit environ 39 400 km avec un stade de 157,5 m. La longueur exacte du stade utilisé est discutée (de 157,5 à 185 m) : le résultat va de 39 400 à 46 000 km environ.",
      },
      {
        question: "Le même jour, la page Le Soleil donne une hauteur à midi plus grande de 7,0° à Montpellier qu'à Lille. Les deux villes sont à environ 780 km l'une de l'autre, du nord au sud. Calcule la circonférence de la Terre.",
        reponse: "C = 780 × 360 / 7,0 ≈ 40 100 km. La valeur mesurée d'un pôle à l'autre est 40 008 km : l'écart n'est que de 0,3 %.",
      },
      { question: "Déduis-en le rayon de la Terre.", reponse: "R = C / (2π) = 40 100 / 6,283 ≈ 6 380 km (rayon moyen réel : 6 371 km)." },
      {
        question: "Pourquoi l'écart de hauteur entre les deux villes est-il le même quel que soit le jour choisi ?",
        reponse: "La hauteur du Soleil à midi vaut 90° − latitude + déclinaison du Soleil. La déclinaison est la même pour les deux villes ce jour-là : la différence de hauteur est donc égale à la différence de latitude (50,6° − 43,6° = 7,0°).",
      },
    ],
  },
  {
    slug: "couleur-des-etoiles",
    niveau: "lycee",
    titre: "Couleur et température des étoiles",
    resume: "Utiliser la loi de Wien pour déduire la température d'une étoile de sa couleur.",
    programme: "Enseignement scientifique de première, thème « Le Soleil, notre source d'énergie » : le rayonnement solaire, la loi de Wien.",
    duree: "1 séance de 1 h",
    materiel: ["Une calculatrice", "Si possible, une observation d'Orion un soir d'hiver"],
    pages: [
      { href: "/ciel/constellations/orion", titre: "Orion" },
      { href: "/voisinage", titre: "Notre voisinage stellaire" },
    ],
    objectifs: ["Appliquer la loi de Wien.", "Relier la couleur d'une étoile à sa température.", "Situer une longueur d'onde dans le spectre (UV, visible, infrarouge)."],
    deroule: [
      "Loi de Wien : λmax × T = 2,898 × 10⁻³ m·K, où λmax est la longueur d'onde du maximum d'émission et T la température de surface en kelvins.",
      "Observer Orion (en vrai ou sur sa fiche) : Bételgeuse est orangée, Rigel bleutée.",
      "Répondre aux questions. Rappel : le visible va d'environ 400 nm (violet) à 800 nm (rouge).",
    ],
    questions: [
      { question: "Le Soleil a une température de surface de 5 772 K. Calcule λmax.", reponse: "λmax = 2,898 × 10⁻³ / 5 772 ≈ 5,02 × 10⁻⁷ m, soit 502 nm, dans le vert-bleu." },
      {
        question: "Pourquoi le Soleil nous paraît-il blanc et non vert ?",
        reponse: "Il émet dans toutes les couleurs du visible, avec un maximum vers 500 nm. Le mélange de toutes ces couleurs paraît blanc à notre œil.",
      },
      {
        question: "Bételgeuse a une température d'environ 3 600 K, Rigel d'environ 12 100 K. Calcule leur λmax et explique leurs couleurs.",
        reponse: "Bételgeuse : 2,898 × 10⁻³ / 3 600 ≈ 805 nm, à la limite de l'infrarouge : elle émet surtout du rouge, d'où sa couleur orangée. Rigel : 2,898 × 10⁻³ / 12 100 ≈ 240 nm, dans l'ultraviolet : dans le visible, elle émet surtout du bleu.",
      },
      { question: "Une étoile émet le plus de lumière à 400 nm. Quelle est sa température ?", reponse: "T = 2,898 × 10⁻³ / 4,00 × 10⁻⁷ ≈ 7 200 K : une étoile blanche, plus chaude que le Soleil." },
      {
        question: "Le filament d'une ampoule à incandescence est à environ 2 700 K. Où se trouve son maximum ? Qu'en déduis-tu ?",
        reponse: "λmax ≈ 2,898 × 10⁻³ / 2 700 ≈ 1 070 nm, dans l'infrarouge : l'ampoule produit surtout de la chaleur et peu de lumière visible.",
      },
    ],
    plusLoin: "Les températures citées sont des valeurs approchées : celle de Bételgeuse varie selon les études (de 3 500 à 3 700 K environ).",
  },
]

export const ficheEnseignant = (slug: string) => FICHES.find((f) => f.slug === slug)
