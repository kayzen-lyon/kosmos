"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Canvas, useThree } from "@react-three/fiber"
import * as THREE from "three"
import { Body, Equator, Observer } from "astronomy-engine"
import { Minus, Plus, Search, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { StarPoints } from "./star-points"
import { LabelLayer, LabelProjector, type SceneLabel } from "@/components/scene/label-layer"
import { SkyControls, clampFov, type View } from "./sky-controls"
import { useData } from "@/hooks/use-data"
import { ConstellationsFileSchema, StarsFileSchema, type StarRow } from "@/lib/data-schemas"
import { formatDec, formatRa, nomAffiche, radecToVector } from "@/lib/stars"
import { formatNumber, pcToLy } from "@/lib/units"

const R = 100
const DEG = Math.PI / 180

type Selection =
  | { kind: "etoile"; row: StarRow }
  | { kind: "constellation"; id: string }
  | { kind: "planete"; nom: string; ra: number; dec: number; distAU: number }

const PLANETES: [string, Body][] = [
  ["Soleil", Body.Sun],
  ["Lune", Body.Moon],
  ["Mercure", Body.Mercury],
  ["Vénus", Body.Venus],
  ["Mars", Body.Mars],
  ["Jupiter", Body.Jupiter],
  ["Saturne", Body.Saturn],
  ["Uranus", Body.Uranus],
  ["Neptune", Body.Neptune],
]

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()

function ConstellationLines({ segments }: { segments: [number, number][][] }) {
  const geometry = useMemo(() => {
    const pts: number[] = []
    for (const seg of segments) {
      for (let i = 0; i < seg.length - 1; i++) {
        pts.push(...radecToVector(seg[i][0], seg[i][1], R * 0.999), ...radecToVector(seg[i + 1][0], seg[i + 1][1], R * 0.999))
      }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3))
    return g
  }, [segments])
  return (
    <lineSegments geometry={geometry}>
      <lineBasicMaterial color="#5fb4d6" transparent opacity={0.45} />
    </lineSegments>
  )
}

/** Sélection d'une étoile au clic : l'étoile la plus brillante proche de la direction cliquée. */
function Picker({ stars, onPick }: { stars: StarRow[]; onPick: (row: StarRow | null) => void }) {
  const { gl, camera } = useThree()
  const vectors = useMemo(() => stars.map((s) => new THREE.Vector3(...radecToVector(s[0], s[1], 1))), [stars])
  useEffect(() => {
    const el = gl.domElement
    let start: { x: number; y: number } | null = null
    const down = (e: PointerEvent) => (start = { x: e.clientX, y: e.clientY })
    const up = (e: PointerEvent) => {
      if (!start || Math.hypot(e.clientX - start.x, e.clientY - start.y) > 5) return
      const rect = el.getBoundingClientRect()
      const ndc = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1)
      const ray = new THREE.Raycaster()
      ray.setFromCamera(ndc, camera)
      const dir = ray.ray.direction
      const threshold = Math.cos((((camera as THREE.PerspectiveCamera).fov * 0.02) * Math.PI) / 180)
      let best = -1
      let bestScore = Infinity
      vectors.forEach((v, i) => {
        const d = v.dot(dir)
        if (d < threshold) return
        const score = stars[i][2] - d * 50 // privilégie les étoiles brillantes et proches du clic
        if (score < bestScore) {
          bestScore = score
          best = i
        }
      })
      onPick(best >= 0 ? stars[best] : null)
    }
    el.addEventListener("pointerdown", down)
    el.addEventListener("pointerup", up)
    return () => {
      el.removeEventListener("pointerdown", down)
      el.removeEventListener("pointerup", up)
    }
  }, [gl, camera, vectors, stars, onPick])
  return null
}

export default function SkyExplorer() {
  const { data: starsFile, error: e1 } = useData("/data/stars.json", StarsFileSchema)
  const { data: constFile, error: e2 } = useData("/data/constellations.json", ConstellationsFileSchema)
  const [showLines, setShowLines] = useState(true)
  const [showNames, setShowNames] = useState(true)
  const [showPlanets, setShowPlanets] = useState(true)
  const [limit, setLimit] = useState(6)
  const [query, setQuery] = useState("")
  const [selection, setSelection] = useState<Selection | null>(null)
  const view = useRef<View>({ yaw: 83 * DEG, pitch: 0, fov: 70 }) // départ : Orion
  const goal = useRef<View | null>(null)
  const [date] = useState(() => new Date())

  const stars = useMemo(() => starsFile?.etoiles ?? [], [starsFile])
  const constellations = useMemo(() => constFile?.constellations ?? [], [constFile])
  const conName = useMemo(() => new Map(constellations.map((c) => [c.id, c.nom])), [constellations])
  const segments = useMemo(() => constellations.flatMap((c) => c.lignes), [constellations])
  const stars3d = useMemo(() => stars.map(([ra, dec, mag, ci]) => ({ ra, dec, mag, ci })), [stars])
  const named = useMemo(() => stars.filter((s) => s[5] && s[2] <= 2.5), [stars])

  const planets = useMemo(() => {
    const obs = new Observer(0, 0, 0)
    return PLANETES.map(([nom, body]) => {
      const eq = Equator(body, date, obs, false, true) // J2000, géocentrique (observateur au niveau de la mer à 0°, 0°)
      return { nom, ra: eq.ra * 15, dec: eq.dec, distAU: eq.dist }
    })
  }, [date])

  const layerRef = useRef<HTMLDivElement>(null)
  const labels = useMemo<SceneLabel[]>(() => {
    const out: SceneLabel[] = []
    if (showNames) {
      for (const c of constellations)
        out.push({ key: `c-${c.id}`, position: radecToVector(c.centre[0], c.centre[1], R * 0.98), text: c.nom, className: "text-[11px] uppercase tracking-wider text-sky-300/70" })
      for (const s of named)
        out.push({ key: `s-${s[0]}-${s[1]}`, position: radecToVector(s[0], s[1], R * 0.98), text: nomAffiche(s[5]!), className: "pl-12 text-[11px] text-amber-100/80" })
    }
    if (showPlanets)
      for (const p of planets)
        out.push({
          key: `p-${p.nom}`,
          position: radecToVector(p.ra, p.dec, R * 0.97),
          text: `● ${p.nom}`,
          className: "rounded bg-black/40 px-1 text-[11px] text-orange-200",
          onClick: () => setSelection({ kind: "planete", ...p }),
        })
    return out
  }, [showNames, showPlanets, constellations, named, planets])

  const lookAt = (ra: number, dec: number, fov = 40) => {
    goal.current = { yaw: ra * DEG, pitch: dec * DEG, fov }
  }

  const results = useMemo(() => {
    const q = norm(query.trim())
    if (q.length < 2) return []
    const out: { label: string; detail: string; select: () => void }[] = []
    for (const p of planets)
      if (norm(p.nom).includes(q)) out.push({ label: p.nom, detail: "Système solaire", select: () => (setSelection({ kind: "planete", ...p }), lookAt(p.ra, p.dec)) })
    for (const c of constellations)
      if (norm(c.nom).includes(q) || norm(c.latin).includes(q))
        out.push({ label: c.nom, detail: `Constellation (${c.latin})`, select: () => (setSelection({ kind: "constellation", id: c.id }), lookAt(c.centre[0], c.centre[1], 60)) })
    for (const s of stars) {
      if (out.length >= 12) break
      const names = [s[5], s[5] ? nomAffiche(s[5]) : null, s[6]].filter(Boolean) as string[]
      if (names.some((n) => norm(n).includes(q)))
        out.push({ label: s[5] ? nomAffiche(s[5]) : s[6]!, detail: `Étoile · magnitude ${formatNumber(s[2], 1)}`, select: () => (setSelection({ kind: "etoile", row: s }), lookAt(s[0], s[1], 30)) })
    }
    return out.slice(0, 12)
  }, [query, planets, constellations, stars])

  const onKey = (e: React.KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement) return
    const v = view.current
    const step = (v.fov / 10) * DEG
    if (e.key === "ArrowLeft") v.yaw += step
    else if (e.key === "ArrowRight") v.yaw -= step
    else if (e.key === "ArrowUp") v.pitch = Math.min(v.pitch + step, Math.PI / 2 - 0.01)
    else if (e.key === "ArrowDown") v.pitch = Math.max(v.pitch - step, -Math.PI / 2 + 0.01)
    else if (e.key === "+" || e.key === "=") v.fov = clampFov(v.fov * 0.9)
    else if (e.key === "-") v.fov = clampFov(v.fov * 1.1)
    else return
    goal.current = null
    e.preventDefault()
  }

  if (e1 || e2) return <p className="p-6 text-destructive">Impossible de charger les données du ciel : {e1 ?? e2}</p>

  return (
    <div className="relative h-full w-full" tabIndex={0} onKeyDown={onKey} aria-describedby="ciel-aide">
      <p id="ciel-aide" className="sr-only">
        Sphère céleste vue depuis la Terre, sans horizon. Flèches pour regarder autour, plus et moins pour zoomer. Utilise la recherche ou les
        listes sous la carte pour trouver un objet.
      </p>
      <Canvas camera={{ position: [0, 0, 0], fov: 70, near: 0.1, far: 1000 }} gl={{ alpha: false, antialias: true }} dpr={[1, 2]}>
        <color attach="background" args={["#02030a"]} />
        <SkyControls view={view} goal={goal} />
        {stars3d.length > 0 && <StarPoints stars={stars3d} radius={R} limit={limit} scale={1.8} />}
        {showLines && segments.length > 0 && <ConstellationLines segments={segments} />}
        <Picker stars={stars.filter((s) => s[2] <= limit)} onPick={(row) => row && setSelection({ kind: "etoile", row })} />
        <LabelProjector labels={labels} layerRef={layerRef} />
      </Canvas>
      <LabelLayer labels={labels} layerRef={layerRef} />

      {!starsFile && <p className="absolute inset-0 grid place-items-center text-muted-foreground">Chargement des 8 920 étoiles…</p>}

      <div className="absolute left-3 top-3 w-[min(92vw,20rem)] space-y-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Chercher une étoile, une constellation, une planète…"
            aria-label="Chercher une étoile, une constellation ou une planète"
            aria-controls={query.trim().length >= 2 ? "resultats-ciel" : undefined}
            className="champ w-full rounded-full py-2.5 pl-9 pr-4 backdrop-blur-xl"
          />
        </div>
        {query.trim().length >= 2 && (
          <ul id="resultats-ciel" aria-live="polite" className="max-h-72 overflow-auto verre p-1.5 text-sm">
            {results.length === 0 && <li className="px-2 py-1 text-muted-foreground">Aucun résultat.</li>}
            {results.map((r, i) => (
              <li key={`${r.label}-${i}`}>
                <button type="button" onClick={() => (r.select(), setQuery(""))} className="w-full rounded-lg px-2.5 py-1.5 text-left transition-colors hover:bg-foreground/10 focus:bg-foreground/10">
                  {r.label} <span className="text-xs text-muted-foreground">· {r.detail}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="absolute bottom-3 left-3 flex flex-wrap items-center gap-2 text-sm">
        <Button size="sm" variant={showLines ? "secondary" : "outline"} aria-pressed={showLines} onClick={() => setShowLines(!showLines)}>
          Tracés
        </Button>
        <Button size="sm" variant={showNames ? "secondary" : "outline"} aria-pressed={showNames} onClick={() => setShowNames(!showNames)}>
          Noms
        </Button>
        <Button size="sm" variant={showPlanets ? "secondary" : "outline"} aria-pressed={showPlanets} onClick={() => setShowPlanets(!showPlanets)}>
          Planètes du jour
        </Button>
        <label className="flex items-center gap-2 rounded-full bg-background/75 px-3 py-1.5 backdrop-blur-xl">
          <span>Magnitude limite : {formatNumber(limit, 1)}</span>
          <input type="range" min={2} max={6.5} step={0.5} value={limit} onChange={(e) => setLimit(Number(e.target.value))} className="accent-[hsl(var(--primary))]" />
        </label>
        <Button size="icon" variant="secondary" aria-label="Zoomer" onClick={() => (view.current.fov = clampFov(view.current.fov * 0.8))}>
          <Plus className="h-4 w-4" />
        </Button>
        <Button size="icon" variant="secondary" aria-label="Dézoomer" onClick={() => (view.current.fov = clampFov(view.current.fov * 1.25))}>
          <Minus className="h-4 w-4" />
        </Button>
      </div>

      {selection && (
        <div role="region" aria-label="Objet sélectionné" aria-live="polite" className="absolute right-3 top-3 w-[min(92vw,19rem)] verre p-5 text-sm">
          <div className="flex items-start justify-between gap-2">
            <p className="font-display text-xl font-semibold">
              {selection.kind === "etoile"
                ? selection.row[5]
                  ? nomAffiche(selection.row[5])
                  : (selection.row[6] ?? "Étoile sans nom")
                : selection.kind === "constellation"
                  ? conName.get(selection.id)
                  : selection.nom}
            </p>
            <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setSelection(null)} aria-label="Fermer">
              <X className="h-4 w-4" />
            </Button>
          </div>
          {selection.kind === "etoile" && <StarDetails row={selection.row} conName={conName} />}
          {selection.kind === "constellation" && (
            <p className="mt-2 text-muted-foreground">
              Constellation {constellations.find((c) => c.id === selection.id)?.latin} ({selection.id}). Les tracés relient les étoiles
              principales selon l&apos;usage traditionnel : ce ne sont pas des frontières officielles.
            </p>
          )}
          {selection.kind === "planete" && (
            <dl className="mt-2 space-y-1">
              <Row k="Ascension droite" v={formatRa(selection.ra)} />
              <Row k="Déclinaison" v={formatDec(selection.dec)} />
              <Row k="Distance à la Terre" v={`${formatNumber(selection.distAU, selection.distAU < 0.1 ? 5 : 3)} UA`} />
              <p className="pt-1 text-xs text-muted-foreground">Position du {date.toLocaleDateString("fr-FR")}, calculée avec Astronomy Engine.</p>
            </dl>
          )}
        </div>
      )}
    </div>
  )
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-muted-foreground">{k}</dt>
      <dd className="text-right">{v}</dd>
    </div>
  )
}

function StarDetails({ row, conName }: { row: StarRow; conName: Map<string, string> }) {
  const [ra, dec, mag, ci, hip, nom, des, con, dist, spect] = row
  return (
    <dl className="mt-2 space-y-1">
      {nom && nomAffiche(nom) !== nom && <Row k="Nom officiel (UAI)" v={nom} />}
      {des && <Row k="Désignation" v={des} />}
      <Row k="Constellation" v={con ? (conName.get(con) ?? con) : "donnée non disponible"} />
      <Row k="Magnitude apparente" v={formatNumber(mag, 2)} />
      <Row k="Distance" v={dist === null ? "donnée non disponible" : `${formatNumber(pcToLy(dist), dist < 30 ? 1 : 0)} années-lumière`} />
      <Row k="Type spectral" v={spect ?? "donnée non disponible"} />
      <Row k="Indice de couleur B-V" v={ci === null ? "donnée non disponible" : formatNumber(ci, 2)} />
      <Row k="Ascension droite" v={formatRa(ra)} />
      <Row k="Déclinaison" v={formatDec(dec)} />
      {hip !== null && <Row k="Catalogue Hipparcos" v={`HIP ${hip}`} />}
      <p className="pt-1 text-xs text-muted-foreground">Données : HYG Database v4.4 (CC BY-SA 4.0).</p>
    </dl>
  )
}
