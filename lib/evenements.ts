import {
  AngleFromSun,
  AngleBetween,
  Body,
  Equator,
  GeoVector,
  Horizon,
  Illumination,
  NextGlobalSolarEclipse,
  NextLunarEclipse,
  NextLocalSolarEclipse,
  NextMoonQuarter,
  Observer,
  SearchGlobalSolarEclipse,
  SearchLocalSolarEclipse,
  SearchLunarEclipse,
  SearchMaxElongation,
  SearchMoonQuarter,
  SearchRelativeLongitude,
  SearchSunLongitude,
  Seasons,
  EclipseKind,
} from "astronomy-engine"
import { LIEU_DEFAUT, type Lieu } from "./lieux"
import { formatNumber } from "./units"
import { NOM_CATEGORIE, type Categorie, type Evenement } from "./evenements-noms"

export { NOM_CATEGORIE, type Categorie, type Evenement }

const PLANETES: [Body, string][] = [
  [Body.Mercury, "Mercure"],
  [Body.Venus, "Vénus"],
  [Body.Mars, "Mars"],
  [Body.Jupiter, "Jupiter"],
  [Body.Saturn, "Saturne"],
]
const DE = (nom: string) => (/^[AEIOUÉ]/.test(nom) ? `d'${nom}` : `de ${nom}`)

/**
 * Principaux essaims d'étoiles filantes, d'après la liste de travail de l'Organisation internationale des météores (IMO).
 * Le maximum revient chaque année à la même longitude du Soleil : la date se calcule pour n'importe quelle année.
 */
export const ESSAIMS = [
  { id: "quadrantides", nom: "Quadrantides", longitude: 283.15, zhr: 80, radiant: "Bouvier (nord-est, après minuit)", origine: "l'astéroïde 2003 EH1" },
  { id: "lyrides", nom: "Lyrides", longitude: 32.32, zhr: 18, radiant: "Lyre (est, seconde moitié de nuit)", origine: "la comète Thatcher" },
  { id: "eta-aquarides", nom: "Êta Aquarides", longitude: 45.5, zhr: 50, radiant: "Verseau (est, juste avant l'aube)", origine: "la comète de Halley" },
  { id: "delta-aquarides", nom: "Delta Aquarides du Sud", longitude: 127, zhr: 25, radiant: "Verseau (sud, vers 2 h)", origine: "la comète 96P/Machholz" },
  { id: "perseides", nom: "Perséides", longitude: 140, zhr: 100, radiant: "Persée (nord-est, toute la nuit)", origine: "la comète Swift-Tuttle" },
  { id: "draconides", nom: "Draconides", longitude: 195.4, zhr: 10, radiant: "Dragon (nord, en début de nuit)", origine: "la comète Giacobini-Zinner" },
  { id: "orionides", nom: "Orionides", longitude: 208, zhr: 20, radiant: "Orion (est, après minuit)", origine: "la comète de Halley" },
  { id: "leonides", nom: "Léonides", longitude: 235.27, zhr: 15, radiant: "Lion (est, après minuit)", origine: "la comète Tempel-Tuttle" },
  { id: "geminides", nom: "Géminides", longitude: 262.2, zhr: 150, radiant: "Gémeaux (est, presque toute la nuit)", origine: "l'astéroïde Phaéton" },
  { id: "ursides", nom: "Ursides", longitude: 270.7, zhr: 10, radiant: "Petite Ourse (nord, toute la nuit)", origine: "la comète Tuttle" },
]

const iso = (d: Date) => d.toISOString()
const pct = (x: number) => `${Math.round(x * 100)} %`
const deg = (x: number) => `${formatNumber(x, 1)}°`
/** La Lune mesure un demi-degré : la comparaison parle davantage qu'un angle. */
const enLunes = (x: number) => (x < 0.5 ? "moins que le diamètre de la Lune" : `environ ${Math.round(x * 2)} fois le diamètre de la Lune`)

/** Hauteur d'un astre au-dessus de l'horizon du lieu. */
function hauteurAstre(corps: Body, date: Date, obs: Observer) {
  const eq = Equator(corps, date, obs, true, true)
  return Horizon(date, obs, eq.ra, eq.dec, "normal").altitude
}

/** Fraction éclairée de la Lune à une date. */
export const fractionLune = (date: Date) => Illumination(Body.Moon, date).phase_fraction

/** Minima de la distance angulaire entre deux astres (vue géocentrique), sous un seuil. */
function rapprochements(a: Body, b: Body, debut: Date, fin: Date, pasHeures: number, seuil: number) {
  const sep = (t: number) => AngleBetween(GeoVector(a, new Date(t), true), GeoVector(b, new Date(t), true))
  const pas = pasHeures * 3_600_000
  const res: { date: Date; sep: number }[] = []
  let p = sep(debut.getTime() - pas)
  let c = sep(debut.getTime())
  for (let t = debut.getTime(); t < fin.getTime(); t += pas) {
    const n = sep(t + pas)
    if (c < p && c <= n && c < seuil) {
      // Affinage par sections dorées dans [t - pas, t + pas].
      let lo = t - pas
      let hi = t + pas
      for (let k = 0; k < 40; k++) {
        const m1 = hi - (hi - lo) / 1.618
        const m2 = lo + (hi - lo) / 1.618
        if (sep(m1) < sep(m2)) hi = m2
        else lo = m1
      }
      const tm = (lo + hi) / 2
      res.push({ date: new Date(tm), sep: sep(tm) })
    }
    p = c
    c = n
  }
  return res
}

/**
 * Événements du ciel entre deux dates, calculés avec astronomy-engine ; visibilité donnée pour le lieu (Lyon par défaut).
 * Rapprochements : séparation vue du centre de la Terre, à quelques centièmes de degré près vue de France.
 */
export function evenements(debut: Date, fin: Date, lieu: Lieu = LIEU_DEFAUT): Evenement[] {
  const obs = new Observer(lieu.latitude, lieu.longitude, 0)
  const ev: Evenement[] = []
  const dans = (d: Date) => d >= debut && d < fin

  // Phases de la Lune.
  const NOMS = ["Nouvelle lune", "Premier quartier", "Pleine lune", "Dernier quartier"]
  for (let q = SearchMoonQuarter(debut); q.time.date < fin; q = NextMoonQuarter(q)) {
    ev.push({
      id: `lune-${iso(q.time.date)}`,
      date: iso(q.time.date),
      categorie: "lune",
      titre: NOMS[q.quarter],
      texte:
        q.quarter === 0
          ? "Lune invisible : les meilleures nuits du mois pour les galaxies et les nébuleuses."
          : q.quarter === 2
            ? "La Lune se lève au coucher du Soleil et éclaire toute la nuit."
            : "La Lune est à moitié éclairée.",
      importance: q.quarter === 2 ? 2 : 1,
    })
  }

  // Saisons.
  for (let a = debut.getUTCFullYear(); a <= fin.getUTCFullYear(); a++) {
    const s = Seasons(a)
    const liste: [Date, string, string][] = [
      [s.mar_equinox.date, "Équinoxe de mars", "Le jour et la nuit durent à peu près 12 heures partout sur Terre ; début du printemps dans l'hémisphère nord."],
      [s.jun_solstice.date, "Solstice de juin", "Jour le plus long de l'année dans l'hémisphère nord, le plus court dans l'hémisphère sud."],
      [s.sep_equinox.date, "Équinoxe de septembre", "Début de l'automne dans l'hémisphère nord ; le Soleil se lève plein est."],
      [s.dec_solstice.date, "Solstice de décembre", "Jour le plus court de l'année dans l'hémisphère nord ; les jours rallongent ensuite."],
    ]
    for (const [d, titre, texte] of liste) if (dans(d)) ev.push({ id: `saison-${iso(d)}`, date: iso(d), categorie: "saison", titre, texte, importance: 1 })
  }

  // Éclipses de Lune.
  for (let e = SearchLunarEclipse(debut); e.peak.date < fin; e = NextLunarEclipse(e.peak)) {
    const h = hauteurAstre(Body.Moon, e.peak.date, obs)
    const type = e.kind === EclipseKind.Total ? "totale" : e.kind === EclipseKind.Partial ? "partielle" : "par la pénombre"
    ev.push({
      id: `eclipse-lune-${iso(e.peak.date)}`,
      date: iso(e.peak.date),
      categorie: "eclipse",
      titre: `Éclipse de Lune ${type}`,
      texte:
        h > 0
          ? `Visible depuis ${lieu.nom} : au maximum, la Lune est à ${Math.round(h)}° au-dessus de l'horizon.${e.kind === EclipseKind.Penumbral ? " Assombrissement léger, difficile à remarquer." : ""}`
          : `Invisible depuis ${lieu.nom} au moment du maximum : la Lune est sous l'horizon.`,
      importance: h > 0 && e.kind !== EclipseKind.Penumbral ? 3 : h > 0 ? 2 : 1,
    })
  }

  // Éclipses de Soleil, avec ce qu'on en voit depuis le lieu.
  const locales: { peak: Date; obscuration: number; hauteur: number }[] = []
  for (let l = SearchLocalSolarEclipse(debut, obs); l.peak.time.date < fin; l = NextLocalSolarEclipse(l.peak.time, obs)) {
    locales.push({ peak: l.peak.time.date, obscuration: l.obscuration, hauteur: l.peak.altitude })
  }
  for (let g = SearchGlobalSolarEclipse(debut); g.peak.date < fin; g = NextGlobalSolarEclipse(g.peak)) {
    const type = g.kind === EclipseKind.Total ? "totale" : g.kind === EclipseKind.Annular ? "annulaire" : "partielle"
    const loc = locales.find((l) => Math.abs(l.peak.getTime() - g.peak.date.getTime()) < 86400000)
    const vu = loc && loc.hauteur > 0
    ev.push({
      id: `eclipse-soleil-${iso(g.peak.date)}`,
      date: iso(g.peak.date),
      categorie: "eclipse",
      titre: `Éclipse de Soleil ${type}`,
      texte: vu
        ? `Partielle depuis ${lieu.nom} : jusqu'à ${pct(loc.obscuration)} du disque caché, Soleil à ${Math.round(loc.hauteur)}° de hauteur. Lunettes d'éclipse obligatoires.`
        : `Pas visible depuis ${lieu.nom}.`,
      importance: vu ? 3 : 1,
    })
  }

  // Oppositions des planètes extérieures : au plus près et visibles toute la nuit.
  for (const [corps, nom] of [
    [Body.Mars, "Mars"],
    [Body.Jupiter, "Jupiter"],
    [Body.Saturn, "Saturne"],
    [Body.Uranus, "Uranus"],
    [Body.Neptune, "Neptune"],
  ] as [Body, string][]) {
    const t = SearchRelativeLongitude(corps, 0, debut).date
    if (dans(t))
      ev.push({
        id: `opposition-${nom}-${iso(t)}`,
        date: iso(t),
        categorie: "planete",
        titre: `Opposition ${DE(nom)}`,
        texte: `${nom} est à l'opposé du Soleil : visible toute la nuit, au plus brillant de l'année.${nom === "Uranus" ? " Il faut des jumelles et une carte du ciel." : nom === "Neptune" ? " Il faut un télescope." : ""}`,
        importance: ["Uranus", "Neptune"].includes(nom) ? 1 : 3,
      })
  }

  // Plus grandes élongations de Mercure et de Vénus : les meilleurs moments pour les voir.
  for (const [corps, nom] of [
    [Body.Mercury, "Mercure"],
    [Body.Venus, "Vénus"],
  ] as [Body, string][]) {
    for (let t = debut; t < fin; ) {
      const e = SearchMaxElongation(corps, t)
      if (!dans(e.time.date)) break
      const soir = e.visibility === "evening"
      ev.push({
        id: `elongation-${nom}-${iso(e.time.date)}`,
        date: iso(e.time.date),
        categorie: "planete",
        titre: `${nom} au plus loin du Soleil, ${soir ? "le soir" : "le matin"}`,
        texte: `${nom} s'écarte de ${Math.round(e.elongation)}° du Soleil : cherche-la ${soir ? "à l'ouest après le coucher" : "à l'est avant le lever"} du Soleil.`,
        importance: 2,
      })
      t = new Date(e.time.date.getTime() + 20 * 86400000)
    }
  }

  // Rapprochements de la Lune et des planètes brillantes (moins de 3°), et des planètes entre elles (moins de 1,5°).
  for (const [corps, nom] of PLANETES) {
    for (const r of rapprochements(Body.Moon, corps, debut, fin, 3, 3)) {
      if (AngleFromSun(corps, r.date) < 15) continue
      ev.push({
        id: `lune-${nom}-${iso(r.date)}`,
        date: iso(r.date),
        categorie: "rapprochement",
        titre: `La Lune près ${DE(nom)}`,
        texte: `${deg(r.sep)} les séparent, ${enLunes(r.sep)}. Lune éclairée à ${pct(fractionLune(r.date))}.`,
        importance: r.sep < 1 ? 2 : 1,
      })
    }
  }
  for (let i = 0; i < PLANETES.length; i++)
    for (let j = i + 1; j < PLANETES.length; j++) {
      const [a, na] = PLANETES[i]
      const [b, nb] = PLANETES[j]
      for (const r of rapprochements(a, b, debut, fin, 24, 1.5)) {
        if (AngleFromSun(a, r.date) < 12) continue
        ev.push({
          id: `rapprochement-${na}-${nb}-${iso(r.date)}`,
          date: iso(r.date),
          categorie: "rapprochement",
          titre: `${na} et ${nb} côte à côte`,
          texte: `Les deux planètes ne sont séparées que de ${deg(r.sep)} dans le ciel, ${enLunes(r.sep)}.`,
          importance: 2,
        })
      }
    }

  // Étoiles filantes, avec la gêne due à la Lune.
  for (const e of ESSAIMS) {
    for (let t = SearchSunLongitude(e.longitude, new Date(debut.getTime() - 86400000), 370); t && t.date < fin; t = SearchSunLongitude(e.longitude, new Date(t.date.getTime() + 300 * 86400000), 120)) {
      if (!dans(t.date)) continue
      const f = fractionLune(t.date)
      ev.push({
        id: `filantes-${e.id}-${iso(t.date)}`,
        date: iso(t.date),
        categorie: "filantes",
        titre: `Maximum des ${e.nom}`,
        texte: `Jusqu'à ${e.zhr} météores par heure dans un ciel idéal (beaucoup moins en ville). Radiant : ${e.radiant}. Poussières laissées par ${e.origine}. Lune éclairée à ${pct(f)}${f > 0.6 ? " : elle gênera beaucoup." : f < 0.3 ? " : bonnes conditions." : "."}`,
        importance: e.zhr >= 50 ? 3 : 1,
      })
    }
  }

  return ev.sort((a, b) => a.date.localeCompare(b.date))
}

/** Calendrier au format iCalendar (RFC 5545), pour l'ajouter à un agenda. */
export function versIcs(liste: Evenement[], maintenant: Date, url: string): string {
  const echapper = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n")
  const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")
  // Lignes de 75 octets au plus, repliées avec une espace (RFC 5545, § 3.1).
  const plier = (l: string) => {
    const out: string[] = []
    let cur = ""
    for (const ch of l) {
      if (new TextEncoder().encode(cur + ch).length > (out.length ? 74 : 75)) {
        out.push(cur)
        cur = ch
      } else cur += ch
    }
    out.push(cur)
    return out.join("\r\n ")
  }
  const lignes = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Kosmos//Evenements du ciel//FR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:Kosmos — le ciel",
    "X-WR-TIMEZONE:Europe/Paris",
  ]
  for (const e of liste) {
    const d = new Date(e.date)
    lignes.push(
      "BEGIN:VEVENT",
      `UID:${e.id.replace(/[^a-zA-Z0-9-]/g, "")}@kosmos`,
      `DTSTAMP:${stamp(maintenant)}`,
      `DTSTART:${stamp(d)}`,
      `DTEND:${stamp(new Date(d.getTime() + 3_600_000))}`,
      `SUMMARY:${echapper(e.titre)}`,
      `DESCRIPTION:${echapper(e.texte)}`,
      `CATEGORIES:${echapper(NOM_CATEGORIE[e.categorie])}`,
      `URL:${url}`,
      "END:VEVENT",
    )
  }
  lignes.push("END:VCALENDAR")
  return lignes.map(plier).join("\r\n") + "\r\n"
}

