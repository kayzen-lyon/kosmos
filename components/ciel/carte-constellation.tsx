import type { FicheConstellation } from "@/lib/constellations"

const RAD = Math.PI / 180

/** Projection stéréographique centrée sur la constellation : nord en haut, est à gauche, comme dans le ciel. */
function projecteur(ra0: number, dec0: number) {
  const s0 = Math.sin(dec0 * RAD)
  const c0 = Math.cos(dec0 * RAD)
  return (ra: number, dec: number): [number, number] => {
    const d = (ra - ra0) * RAD
    const sd = Math.sin(dec * RAD)
    const cd = Math.cos(dec * RAD)
    const k = 2 / (1 + s0 * sd + c0 * cd * Math.cos(d))
    return [-k * cd * Math.sin(d), k * (c0 * sd - s0 * cd * Math.cos(d))]
  }
}

/** Carte de la figure d'une constellation (lignes du Stellarium, étoiles du catalogue HYG). */
export function CarteConstellation({ fiche, taille = 520 }: { fiche: FicheConstellation; taille?: number }) {
  const { c, carte, etoiles } = fiche
  const proj = projecteur(c.centre[0], c.centre[1])
  const lignes = c.lignes.map((l) => l.map(([ra, dec]) => proj(ra, dec)))
  const pts = carte.map(([ra, dec, mag]) => [...proj(ra, dec), mag] as const)
  const ref = lignes.flat().length ? lignes.flat() : pts.map(([x, y]) => [x, y] as [number, number])
  const xs = ref.map((p) => p[0])
  const ys = ref.map((p) => p[1])
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  const etendue = Math.max(x1 - x0, y1 - y0, 0.05) * 1.3
  const cx = (x0 + x1) / 2
  const cy = (y0 + y1) / 2
  const ech = taille / etendue
  const X = (x: number) => taille / 2 + (x - cx) * ech
  const Y = (y: number) => taille / 2 - (y - cy) * ech
  const r = (mag: number) => Math.max(0.8, 5.2 - mag * 0.75)
  const dedans = (x: number, y: number) => X(x) > -10 && X(x) < taille + 10 && Y(y) > -10 && Y(y) < taille + 10
  const noms = etoiles.filter((e) => e.nom).slice(0, 4).map((e) => ({ e, p: proj(e.ra, e.dec) }))

  return (
    <svg
      viewBox={`0 0 ${taille} ${taille}`}
      role="img"
      aria-label={`Carte de la constellation ${c.nom} : ${carte.length} étoiles visibles à l'œil nu, nord en haut, est à gauche.`}
      className="h-auto w-full rounded-carte bg-[hsl(225_40%_6%)]"
    >
      <defs>
        <radialGradient id={`halo-${c.id}`}>
          <stop offset="0" stopColor="hsl(var(--accent))" stopOpacity="0.18" />
          <stop offset="1" stopColor="hsl(var(--accent))" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={taille / 2} cy={taille / 2} r={taille / 2} fill={`url(#halo-${c.id})`} />
      {lignes.map((l, i) => (
        <polyline
          key={i}
          points={l.map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(" ")}
          fill="none"
          stroke="hsl(var(--accent) / 0.55)"
          strokeWidth={1.4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
      {pts
        .filter(([x, y]) => dedans(x, y))
        .map(([x, y, mag], i) => (
          <circle key={i} cx={X(x)} cy={Y(y)} r={r(mag)} fill="white" opacity={Math.min(1, 1.25 - mag / 7)} />
        ))}
      {noms.map(({ e, p }) => (
        <text key={e.nom} x={X(p[0]) + r(e.mag) + 4} y={Y(p[1]) + 4} className="fill-white/80 text-[13px]" style={{ fontFamily: "var(--font-sans)" }}>
          {e.nom}
        </text>
      ))}
      <text x={12} y={22} className="fill-white/50 font-mono text-[11px]">
        N ↑ · E ←
      </text>
    </svg>
  )
}
