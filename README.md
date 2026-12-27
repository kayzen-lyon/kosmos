<h1 align="center">Kosmos by KAYZEN</h1>

<p align="center"><b>Atlas d'astronomie en français : Système solaire à la position réelle des planètes, ciel étoilé, galaxies et exoplanètes en 3D, avec des données ouvertes et sourcées.</b></p>

<p align="center">
  <a href="https://kosmos.kayzen-lyon.com"><img src="https://img.shields.io/badge/Site-kosmos.kayzen--lyon.com-B7481F" alt="Site : kosmos.kayzen-lyon.com"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/Licence-MIT-1F3B61" alt="Licence : MIT"></a>
  <a href="https://kosmos.kayzen-lyon.com"><img src="https://img.shields.io/badge/Plateformes-Web-0BBE6D" alt="Plateformes : Web"></a>
</p>

<p align="center">
  <a href="https://kosmos.kayzen-lyon.com"><img src="docs/captures/apercu-site.jpg" alt="Capture d'écran du site Kosmos by KAYZEN" width="860"></a>
</p>

Site éducatif en français pour explorer l'Univers, du Système solaire aux galaxies lointaines. Il contient des scènes 3D et ne publie que
des données ouvertes, chacune avec sa source.

Kosmos est un site indépendant : il n'est ni affilié à la NASA, à l'ESA ou aux autres organismes cités, ni approuvé par eux.

## Pages

| Page | Contenu | Données |
| --- | --- | --- |
| `/` | Galaxie spirale en 3D (vue d'artiste) et parcours | modèle procédural |
| `/systeme-solaire` | Planètes à leur position réelle, à n'importe quelle date, avec deux échelles et des visites guidées | astronomy-engine (vérifié face à JPL Horizons) |
| `/planetes`, `/planetes/[slug]` | Fiches MDX, globe 3D, chiffres clés, images | NASA Fact Sheets, Solar System Scope, USGS (Pluton, Cérès), NASA Images |
| `/ciel` | 8 920 étoiles visibles à l'œil nu et 88 constellations | HYG v4.4, d3-celestial |
| `/voisinage` | Étoiles à moins de 5 parsecs, en 3D | HYG v4.4 |
| `/galaxies` | Modèle 3D réglable, catalogue de Messier, images Hubble et Webb | OpenNGC, ESA/Hubble, ESA/Webb |
| `/exoplanetes` | Graphiques et catalogue filtrable | NASA Exoplanet Archive (pscomppars) |
| `/echelles` | De la Terre à l'Univers observable | fiches NASA/ESA |
| `/image-du-jour` | APOD du jour (clé côté serveur, cache 24 h, image jamais stockée) | NASA APOD |
| `/asteroides` | Passages près de la Terre sur 7 jours, avec un lien vers la fiche JPL | NASA NeoWs, JPL SBDB |
| `/quiz`, `/glossaire`, `/sources` | Quiz à 3 niveaux, 43 définitions, toutes les licences | — |

## Démarrer

```bash
pnpm install
cp .env.example .env.local   # puis renseigner NASA_API_KEY
pnpm dev
```

## Données

Les scripts de `scripts/` téléchargent les sources (avec un cache dans `.cache/`), les valident avec zod et écrivent `public/data/*.json`.
Chaque fichier contient un bloc `meta` : source, licence, date d'extraction et remerciements.

```bash
pnpm data:generate     # étoiles, constellations, Messier, exoplanètes
pnpm textures:download # textures Solar System Scope (CC BY 4.0) + mosaïques USGS de Pluton et Cérès, converties en WebP
pnpm exoplanets:generate -- --refresh   # nouvel instantané du NASA Exoplanet Archive
```

Les fichiers dérivés de sources sous CC BY-SA (HYG, OpenNGC) restent sous CC BY-SA 4.0.

## Qualité

```bash
pnpm lint
pnpm typecheck
pnpm test        # Vitest : unités, positions comparées à JPL Horizons, glossaire, exoplanètes, NeoWs
pnpm build
pnpm test:e2e    # Playwright + axe (WCAG 2.1 AA) sur toutes les pages, après pnpm build
```

## Ajouter un contenu

1. Ajouter la source dans `data/sources.json` (ou `data/sources-contenu.json`) avec sa licence **avant** de l'utiliser. `getSource()`
   refuse un identifiant inconnu.
2. Les fiches sont dans `content/planetes/*.mdx`. Le champ `sources` de leur en-tête est obligatoire.
3. Quand une donnée manque, le site affiche « donnée non disponible » : n'invente jamais de valeur.

## Déploiement (Cloudflare Workers)

Le site tourne sur Cloudflare Workers grâce à [OpenNext](https://opennext.js.org/cloudflare) (`@opennextjs/cloudflare`).
La configuration est dans `wrangler.jsonc` et `open-next.config.ts`.

```bash
npx wrangler login                     # une fois, avec votre compte Cloudflare
npx wrangler secret put NASA_API_KEY   # clé personnelle obtenue sur https://api.nasa.gov
pnpm run deploy                        # build OpenNext + déploiement
```

- **Clé NASA** : sans clé, le site utilise `DEMO_KEY`, limitée à quelques requêtes par heure et partagée entre tous ses
  utilisateurs. L'image du jour risque alors d'être indisponible. En local, mettre la clé dans `.env.local` (pour `pnpm dev`)
  et dans `.dev.vars` (pour `pnpm preview`, voir `.dev.vars.example`).
- **URL du site** : définir `NEXT_PUBLIC_SITE_URL` (URL publique, sans `/` final) avant le build, pour le sitemap et les balises
  Open Graph.
- **Cache** : les pages sont servies depuis un espace KV (`NEXT_INC_CACHE_KV`) que Wrangler crée automatiquement au premier
  déploiement. Chaque copie est effacée au bout de 8 jours (`lib/cache-kv.ts` et `scripts/expiration-cache.mjs`).
- **Essai local du Worker** : `pnpm preview` (build OpenNext puis serveur local sur le moteur de Cloudflare).
- **Windows** : `.npmrc` contient `node-linker=hoisted`. Sans ce réglage, le bundle OpenNext embarque une version non
  corrigée de Next.js et le Worker plante.

## Licence

Le **code** du projet est sous licence [MIT](LICENSE).

Les **données et images** incluses gardent leur propre licence, détaillée dans `data/sources.json` et sur la page `/sources` :

- `public/data/` : catalogues HYG et OpenNGC sous **CC BY-SA 4.0** (les fichiers dérivés restent sous CC BY-SA 4.0),
  archive des exoplanètes de la NASA (usage libre avec remerciement).
- `public/textures/` : textures Solar System Scope sous **CC BY 4.0** ; mosaïques de Pluton et Cérès de l'USGS (domaine public,
  citer les auteurs).
- Les images ESA/Hubble, ESA/Webb et APOD ne sont pas stockées dans le dépôt : elles sont affichées depuis leur site
  d'origine avec leur crédit.

Ce site n'est ni affilié à la NASA, ni approuvé par elle.

---

<!-- kayzen-ecosysteme -->
## Écosystème KAYZEN

Ce projet fait partie des outils publiés par [KAYZEN](https://www.kayzen-lyon.com), agence web et studio produit à Lyon (Tarek Belhadj).
Autres outils : [Kleaner](https://kleaner.kayzen-lyon.com) (nettoyeur PC) · [KAYZEN Flux](https://flux.kayzen-lyon.com) (vidéos et musiques) · [DocuSûr](https://docusur.kayzen-lyon.com) (PDF locaux) · [Kreate](https://kreate.kayzen-lyon.com) (DESIGN.md) · [Konsent](https://konsent.kayzen-lyon.com) (audit RGPD) · [Kloud](https://kloud.kayzen-lyon.com) (Telegram en lecteur) · [Sillage](https://sillage.kayzen-lyon.com) (audience sans cookie) · [Nexus](https://nexus.kayzen-lyon.com) (SEO et IA) · [Sentinel](https://sentinel.kayzen-lyon.com) (pentest IA) · [Omnillink](https://omnillink.kayzen-lyon.com) (API de liens) · [Kosmos](https://kosmos.kayzen-lyon.com) (astronomie).

Un site, une application ou un outil sur mesure ? [Parlons-en](https://www.kayzen-lyon.com/contact) · contact@kayzen-lyon.fr
