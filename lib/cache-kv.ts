import kvIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/kv-incremental-cache"
import { getCloudflareContext } from "@opennextjs/cloudflare"

/** Durée de garde d'une copie : 8 jours, comme dans `scripts/expiration-cache.mjs`. */
const GARDE = 8 * 86_400

/**
 * Cache KV d'OpenNext, avec une date d'expiration : l'original garde tout pour toujours, une série par mise en ligne,
 * facturée chaque mois. Le nom reste celui d'origine, car `opennextjs-cloudflare deploy` s'en sert pour déposer les
 * pages pré-rendues.
 */
const cache: typeof kvIncrementalCache = Object.create(kvIncrementalCache)
cache.set = async (key, value, cacheType) => {
  const kv = getCloudflareContext().env.NEXT_INC_CACHE_KV
  if (!kv) return
  try {
    await kv.put(
      kvIncrementalCache["getKVKey"](key, cacheType),
      JSON.stringify({ value, lastModified: Date.now() }),
      { expirationTtl: GARDE },
    )
  } catch (e) {
    console.error("[cache] écriture impossible", e)
  }
}

export default cache
