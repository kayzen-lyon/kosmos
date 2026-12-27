// Lancé par `pnpm run deploy`, entre la construction et la mise en ligne. `opennextjs-cloudflare deploy` dépose les
// pages pré-rendues dans KV sans date d'expiration, et n'a pas d'option pour cela : on l'ajoute à sa copie installée.
import { readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs"
import { pathToFileURL } from "node:url"

// Même durée que lib/cache-kv.ts : 8 jours.
const GARDE = 8 * 86_400
const FICHIER = "node_modules/@opennextjs/cloudflare/dist/cli/commands/populate-cache.js"
const VALEUR = /value: fs\.readFileSync\(fullPath, "utf8"\),/g

/** Code source avec la date d'expiration, ou null si la ligne attendue n'y est pas une seule fois. */
export function ajouterExpiration(source) {
  if (source.includes("expiration_ttl")) return source
  if ((source.match(VALEUR) ?? []).length !== 1) return null
  return source.replace(VALEUR, (ligne) => `${ligne} expiration_ttl: ${GARDE},`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const fichier = realpathSync(FICHIER)
  const corrige = ajouterExpiration(readFileSync(fichier, "utf8"))
  if (corrige === null) throw new Error("OpenNext a changé : revoir scripts/expiration-cache.mjs avant de déployer.")
  // Supprimé d'abord : pnpm partage ce fichier avec son magasin par un lien physique.
  rmSync(fichier)
  writeFileSync(fichier, corrige)
  console.log(`[cache] Pages déposées effacées après ${GARDE} secondes.`)
}
