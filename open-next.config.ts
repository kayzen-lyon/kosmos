import { defineCloudflareConfig } from "@opennextjs/cloudflare"
import memoryQueue from "@opennextjs/cloudflare/overrides/queue/memory-queue"
import cacheKv from "./lib/cache-kv"

/**
 * Cache des pages régénérées (image du jour, astéroïdes) dans Workers KV, effacé au bout de 8 jours.
 * La file mémoire déclenche la régénération en arrière-plan via la liaison WORKER_SELF_REFERENCE.
 */
export default defineCloudflareConfig({
  incrementalCache: cacheKv,
  queue: memoryQueue,
})
