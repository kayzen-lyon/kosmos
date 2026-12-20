import { z } from "zod"

const Vent = z.array(
  z.object({ time_tag: z.string(), active: z.boolean(), proton_speed: z.number().nullable(), proton_density: z.number().nullable() }).passthrough(),
)
const Champ = z.array(z.object({ time_tag: z.string(), active: z.boolean(), bt: z.number().nullable(), bz_gsm: z.number().nullable() }).passthrough())
const Bulletins = z.array(z.object({ product_id: z.string(), issue_datetime: z.string(), message: z.string() }))

export interface VentSolaire {
  date: Date
  vitesse: number | null
  densite: number | null
  bt: number | null
  bz: number | null
}

const utc = (s: string) => new Date(/Z$/.test(s) ? s : `${s.replace(" ", "T")}Z`)

/** Dernière mesure du satellite « actif » (DSCOVR ou ACE) : la NOAA mêle les deux sources dans le même fichier. */
export function derniereMesure(vent: z.infer<typeof Vent>, champ: z.infer<typeof Champ>): VentSolaire | null {
  const v = vent.filter((x) => x.active && x.proton_speed !== null).sort((a, b) => b.time_tag.localeCompare(a.time_tag))[0]
  const c = champ.filter((x) => x.active && x.bz_gsm !== null).sort((a, b) => b.time_tag.localeCompare(a.time_tag))[0]
  if (!v && !c) return null
  return { date: utc((v ?? c).time_tag), vitesse: v?.proton_speed ?? null, densite: v?.proton_density ?? null, bt: c?.bt ?? null, bz: c?.bz_gsm ?? null }
}

/** Lecture simple du vent solaire pour un public non spécialiste. */
export function lectureVent(m: VentSolaire): string {
  const rapide = (m.vitesse ?? 0) >= 600
  const sud = (m.bz ?? 0) <= -10
  if (rapide && sud) return "Vent rapide et champ orienté vers le sud : conditions favorables aux aurores et aux orages magnétiques."
  if (sud) return "Champ magnétique orienté vers le sud : il ouvre la porte du bouclier terrestre ; les aurores deviennent plus probables."
  if (rapide) return "Vent solaire rapide, souvent dû à un trou coronal ; l'activité magnétique peut monter si le champ bascule vers le sud."
  return "Vent solaire calme : pas de perturbation notable du champ magnétique terrestre attendue dans l'heure."
}

export interface Bulletin {
  date: Date
  type: "Alerte" | "Avertissement" | "Veille" | "Bilan" | "Annulation" | "Bulletin"
  texte: string
}

const TYPES: [RegExp, Bulletin["type"]][] = [
  [/^CANCEL/i, "Annulation"],
  [/^(EXTENDED )?WARNING/i, "Avertissement"],
  [/^WATCH/i, "Veille"],
  [/^ALERT/i, "Alerte"],
  [/^SUMMARY/i, "Bilan"],
]

/** Traduction des intitulés de la NOAA les plus courants ; les autres sont signalés sans être inventés. */
const TRADUCTIONS: [RegExp, (m: RegExpMatchArray) => string][] = [
  [/Geomagnetic Storm Category (G\d)/i, (m) => `Orage géomagnétique de niveau ${m[1]} (échelle de G1, mineur, à G5, extrême)`],
  [/Geomagnetic K-index of (\d)/i, (m) => `Indice K de ${m[1]} sur 9 (activité magnétique ${Number(m[1]) >= 5 ? "orageuse" : "agitée"})`],
  [/Geomagnetic Sudden Impulse/i, () => "Choc brusque sur le champ magnétique terrestre : l'arrivée d'une bouffée de vent solaire"],
  [/X-ray Flux exceeded (\w+)/i, (m) => `Éruption solaire : rayons X au-dessus de la classe ${m[1]}`],
  [/Electron 2MeV Integral Flux/i, () => "Électrons très énergétiques en hausse autour de la Terre (gêne possible pour les satellites)"],
  [/Proton (Event|Flux)/i, () => "Tempête de protons solaires (radiations pour les satellites et les vols polaires)"],
  [/Type II Radio Emission/i, () => "Émission radio de type II : souvent le signe d'une éjection de matière par le Soleil"],
  [/Type IV Radio Emission/i, () => "Émission radio de type IV : liée aux grosses éruptions solaires"],
  [/10cm Radio Burst/i, () => "Sursaut radio du Soleil à 10 cm de longueur d'onde"],
]

export function traduireBulletin(message: string, emis: string): Bulletin | null {
  const ligne = message.split(/\r?\n/).find((l) => TYPES.some(([re]) => re.test(l.trim())))?.trim()
  if (!ligne) return null
  const type = TYPES.find(([re]) => re.test(ligne))?.[1] ?? "Bulletin"
  const t = TRADUCTIONS.find(([re]) => re.test(ligne))
  const m = t && ligne.match(t[0])
  const texte = t && m ? t[1](m) : "Autre bulletin technique de la NOAA (non traduit)"
  return { date: utc(emis), type, texte: type === "Annulation" ? `Bulletin précédent retiré ou remplacé : ${texte.charAt(0).toLowerCase()}${texte.slice(1)}` : texte }
}

const SWPC = "https://services.swpc.noaa.gov"

async function lire<T>(url: string, schema: z.ZodType<T>, revalidate: number): Promise<T | null> {
  try {
    const r = await fetch(url, { next: { revalidate }, signal: AbortSignal.timeout(15_000) })
    if (!r.ok) return null
    const p = schema.safeParse(await r.json())
    return p.success ? p.data : null
  } catch {
    return null
  }
}

/** Vent solaire (cache de 10 min) et bulletins des 48 dernières heures (cache de 30 min), NOAA SWPC. */
export async function fetchMeteoEspace(maintenant = new Date()): Promise<{ vent: VentSolaire | null; bulletins: Bulletin[] } | null> {
  const [vent, champ, bulletins] = await Promise.all([
    lire(`${SWPC}/json/rtsw/rtsw_wind_1m.json`, Vent, 600),
    lire(`${SWPC}/json/rtsw/rtsw_mag_1m.json`, Champ, 600),
    lire(`${SWPC}/products/alerts.json`, Bulletins, 1800),
  ])
  if (!vent && !champ && !bulletins) return null
  const limite = maintenant.getTime() - 48 * 3_600_000
  return {
    vent: derniereMesure(vent ?? [], champ ?? []),
    bulletins: (bulletins ?? [])
      .map((b) => traduireBulletin(b.message, b.issue_datetime))
      .filter((b): b is Bulletin => b !== null && b.date.getTime() >= limite)
      .sort((a, b) => b.date.getTime() - a.date.getTime())
      .slice(0, 8),
  }
}
