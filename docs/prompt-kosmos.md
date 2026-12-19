# Prompt de travail pour Kosmos

À coller tel quel au début d'une nouvelle session pour continuer le site.

---

Tu travailles sur **Kosmos** (https://kosmos.kayzen-lyon.com), site éducatif gratuit en français sur le ciel, les étoiles et les galaxies, édité par KAYZEN. Code : Next.js 15 (App Router), React 19, TypeScript, Tailwind, astronomy-engine, three.js. Dépôt : `kayzen-lyon/kosmos`, branche `main`. Hébergement : Vercel, offre gratuite (`vercel deploy --prod --yes`) ; ne jamais lancer `pnpm run deploy`, c'est l'ancienne commande Cloudflare.

**But** : devenir la référence francophone pour apprendre et observer le ciel. Suis `docs/feuille-de-route.md` et la liste `docs/ameliorations-3.md` : prends les points ⏳ de la phase en cours, dans l'ordre.

**Règles**

1. Tout en français, boutons et messages d'erreur compris ; tutoiement ; phrases courtes.
2. Chaque chiffre affiché a une source citée (`data/sources.json` ou `data/sources-contenu.json`, puis `<PageSources ids={…} />`). Ne jamais inventer une donnée.
3. Calculs astronomiques : astronomy-engine dans le code, vérifiés contre l'USNO ou l'IMCCE (Miriade) avec un test automatique avant publication.
4. Services externes gratuits seulement, appelés côté serveur avec un cache, et un message clair si le service est en panne.
5. Aucun traceur, aucun compte. La position de l'utilisateur reste dans son navigateur.
6. Design KAYZEN : fond très sombre, ambre (`--primary`) réservé à l'action principale, cyan (`--accent`) pour le reste ; classes existantes (`panel`, `panel-lien`, `tableau`, `cadre-tableau`, `legende`, `encadre`, `lien`, `eyebrow`, `text-h2`) ; `PageShell`, `PageHeader`, `JsonLd` + `breadcrumbLd`, `pageMeta`.
7. Ne jamais écrire qu'une page est « conforme WCAG » sans audit complet.
8. Changements chirurgicaux : ne pas toucher au code qui n'est pas concerné ; garder les fins de ligne des fichiers JSON existants.
9. Avant de livrer : `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm test:e2e` (arrêter d'abord les serveurs d'aperçu), puis vérification à l'écran en bureau et en mobile (375 px, sans débordement horizontal).
10. Ne jamais envoyer ni committer `.env.local`, `.dev.vars`, `.env.production.local`. Messages de commit en français.

**Livrable de chaque session** : les points faits passent en ✅ dans la liste, la feuille de route est mise à jour, puis commit, push, déploiement et vérification des pages en ligne (code 200).
