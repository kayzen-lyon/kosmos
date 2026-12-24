import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

const PAGES: [string, string][] = [
  ["/", "Explorer l'Univers"],
  ["/lune", "La Lune en ce moment"],
  ["/lune/calendrier", "Calendrier lunaire"],
  ["/lune/carte", "Atlas de la Lune"],
  ["/systeme-solaire", "Système solaire"],
  ["/planetes", "Les planètes"],
  ["/planetes/saturne", "Saturne"],
  ["/ciel", "Le ciel étoilé"],
  ["/ciel/constellations", "Les 88 constellations"],
  ["/ciel/constellations/orion", "Orion"],
  ["/voisinage", "Notre voisinage stellaire"],
  ["/galaxies", "Les galaxies"],
  ["/exoplanetes", "Les exoplanètes"],
  ["/echelles", "Les échelles de l'Univers"],
  ["/en-direct", "Le ciel en direct"],
  ["/ce-soir", "Observer ce soir"],
  ["/evenements", "Calendrier du ciel"],
  ["/ciel-du-mois", "Le ciel d"],
  ["/ciel-du-mois/2026-08", "Le ciel d'août 2026"],
  ["/enseignants", "Espace enseignants"],
  ["/enseignants/mesurer-la-terre", "Mesurer la Terre comme Ératosthène"],
  ["/ciel/carte-a-imprimer", "Carte du ciel à imprimer"],
  ["/ciel/etoiles-variables", "Étoiles variables à suivre"],
  ["/participer", "Participer à la recherche"],
  ["/images-de-la-semaine", "Images de la semaine"],
  ["/soleil", "Le Soleil aujourd'hui"],
  ["/image-du-jour", "Image du jour"],
  ["/asteroides", "Astéroïdes proches"],
  ["/quiz", "Quiz"],
  ["/glossaire", "Glossaire"],
  ["/sources", "Sources et licences"],
  ["/mentions-legales", "Mentions légales"],
  ["/confidentialite", "Confidentialité"],
  ["/accessibilite", "Déclaration d’accessibilité"],
]

for (const [path, titre] of PAGES) {
  test(`${path} : titre, sources et accessibilité`, async ({ page }) => {
    const erreurs: string[] = []
    page.on("pageerror", (e) => erreurs.push(e.message))
    // Animations coupées : sinon axe peut mesurer le contraste d'un bouton en plein fondu d'apparition.
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.goto(path)
    await expect(page.getByRole("heading", { level: 1 })).toContainText(titre)
    await expect(page.locator("html")).toHaveAttribute("lang", "fr")
    // Chaque page de contenu se termine par l'encadré « Sources de cette page ».
    if (!["/", "/sources", "/mentions-legales", "/confidentialite", "/accessibilite"].includes(path)) await expect(page.getByRole("heading", { name: "Sources de cette page" })).toBeVisible()
    // Les scènes WebGL sont exclues de l'analyse axe (canvas sans contenu textuel) ; leurs alternatives texte, elles, sont analysées.
    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).exclude("canvas").analyze()
    expect(axe.violations.map((v) => `${v.id} : ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([])
    expect(erreurs).toEqual([])
  })
}

test("la galaxie d'accueil porte la mention « vue d'artiste »", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByText(/vue d'artiste, modèle simplifié/i).first()).toBeVisible()
})

test("le quiz donne une explication sourcée après une réponse", async ({ page }) => {
  await page.goto("/quiz")
  await page.getByRole("button", { name: /Débutant/ }).click()
  await page.locator("ul li button").first().click()
  await expect(page.getByText("Source :")).toBeVisible()
  await expect(page.getByRole("button", { name: "Question suivante" })).toBeVisible()
})

test("aucune clé d'API dans le HTML de l'image du jour", async ({ page }) => {
  const res = await page.goto("/image-du-jour")
  const html = (await res?.text()) ?? ""
  expect(html).not.toMatch(/api_key=/)
})

test("robots et sitemap", async ({ request }) => {
  expect((await request.get("/robots.txt")).ok()).toBeTruthy()
  const sitemap = await (await request.get("/sitemap.xml")).text()
  expect(sitemap).toContain("/planetes/ceres")
})

test("page 404 en français", async ({ page }) => {
  const res = await page.goto("/nexiste-pas")
  expect(res?.status()).toBe(404)
  await expect(page.getByRole("heading", { level: 1 })).toContainText("perdue")
})

test("la recherche globale trouve une étoile sans accent et ouvre sa constellation", async ({ page }) => {
  await page.goto("/")
  await page.keyboard.press("Control+k")
  await page.getByPlaceholder(/Bételgeuse/).fill("betelgeuse")
  await page.getByRole("option", { name: /Bételgeuse/ }).click()
  await expect(page).toHaveURL(/\/ciel\/constellations\/orion$/)
})

test("le mode nuit reste actif d'une page à l'autre", async ({ page }) => {
  await page.goto("/soleil")
  await page.getByRole("button", { name: /Mode nuit/ }).click()
  await expect(page.locator("html")).toHaveClass(/nuit/)
  await page.goto("/evenements")
  await expect(page.locator("html")).toHaveClass(/nuit/)
})

test("le calendrier du ciel se télécharge au format iCalendar", async ({ request }) => {
  const res = await request.get("/kosmos-ciel.ics")
  expect(res.headers()["content-type"]).toContain("text/calendar")
  expect(await res.text()).toContain("BEGIN:VEVENT")
})

test("la carte du ciel avance d'un jour et revient à maintenant", async ({ page }) => {
  await page.goto("/ciel")
  const champ = page.getByLabel("Date et heure (heure de ton appareil)")
  await expect(champ).toBeVisible({ timeout: 30_000 })
  const avant = await champ.inputValue()
  await page.getByRole("button", { name: "Avancer d'un jour" }).click()
  const apres = await champ.inputValue()
  expect(Date.parse(apres) - Date.parse(avant)).toBe(86_400_000)
  await page.getByRole("button", { name: "Maintenant" }).click()
  expect(Math.abs(Date.parse(await champ.inputValue()) - Date.parse(avant))).toBeLessThan(3 * 60_000)
})
