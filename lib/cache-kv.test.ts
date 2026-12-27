import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { ajouterExpiration } from "../scripts/expiration-cache.mjs"

const installe = "node_modules/@opennextjs/cloudflare/dist/cli/commands/populate-cache.js"

describe("expiration des pages déposées par la mise en ligne", () => {
  it("s'applique une seule fois à la version installée d'OpenNext", () => {
    const corrige = ajouterExpiration(readFileSync(installe, "utf8"))
    expect(corrige).toContain("expiration_ttl: 691200,")
    expect(ajouterExpiration(corrige!)).toBe(corrige)
  })

  it("signale un code qu'elle ne reconnaît pas", () => {
    expect(ajouterExpiration("autre chose")).toBeNull()
  })
})
