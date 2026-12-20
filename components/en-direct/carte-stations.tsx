"use client"

import { useEffect, useMemo, useState } from "react"
import { degreesLat, degreesLong, eciToGeodetic, gstime, json2satrec, propagate, type OMMJsonObject } from "satellite.js"
import type { OrbiteStation } from "@/lib/stations"
import { useLieu } from "@/components/site/choix-lieu"
import { formatNumber } from "@/lib/units"

const L = 1000
const H = 500
const x = (lon: number) => ((lon + 180) / 360) * L
const y = (lat: number) => ((90 - lat) / 180) * H

interface Position {
  lat: number
  lon: number
  altitude: number
  vitesse: number
}

function position(satrec: ReturnType<typeof json2satrec>, date: Date): Position | null {
  const pv = propagate(satrec, date)
  if (!pv) return null
  const g = eciToGeodetic(pv.position, gstime(date))
  const v = pv.velocity
  return {
    lat: degreesLat(g.latitude),
    lon: degreesLong(g.longitude),
    altitude: g.height,
    vitesse: Math.hypot(v.x, v.y, v.z) * 3600,
  }
}

/** Trace au sol de -45 à +45 minutes, coupée là où elle passe d'un bord de la carte à l'autre. */
function trace(satrec: ReturnType<typeof json2satrec>, date: Date): string[] {
  const segments: string[] = []
  let courant: string[] = []
  let lonPrec: number | null = null
  for (let m = -45; m <= 45; m += 1) {
    const p = position(satrec, new Date(date.getTime() + m * 60_000))
    if (!p) continue
    if (lonPrec !== null && Math.abs(p.lon - lonPrec) > 180) {
      segments.push(courant.join(" "))
      courant = []
    }
    courant.push(`${courant.length ? "L" : "M"}${x(p.lon).toFixed(1)},${y(p.lat).toFixed(1)}`)
    lonPrec = p.lon
  }
  if (courant.length) segments.push(courant.join(" "))
  return segments
}

const STYLES = [
  { point: "hsl(var(--accent))", trait: "hsl(var(--accent) / 0.55)" },
  { point: "hsl(var(--foreground))", trait: "hsl(var(--foreground) / 0.45)" },
]

/** Position en direct de l'ISS et de Tiangong, calculée dans le navigateur avec SGP4 à partir des éléments de Celestrak. */
export function CarteStations({ orbites }: { orbites: OrbiteStation[] }) {
  const satrecs = useMemo(() => orbites.map((o) => json2satrec(o.omm as unknown as OMMJsonObject)), [orbites])
  const [date, setDate] = useState<Date | null>(null)
  const [lieu] = useLieu()

  useEffect(() => {
    setDate(new Date())
    const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const id = window.setInterval(() => setDate(new Date()), reduit ? 10_000 : 1000)
    return () => window.clearInterval(id)
  }, [])

  const positions = date ? satrecs.map((s) => position(s, date)) : []
  const traces = useMemo(() => (date ? satrecs.map((s) => trace(s, date)) : []), [satrecs, date && Math.floor(date.getTime() / 30_000)]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div>
      <figure className="cadre-scene overflow-hidden bg-black">
        <svg
          viewBox={`0 0 ${L} ${H}`}
          className="block h-auto w-full"
          role="img"
          aria-label="Carte du monde avec la position actuelle de l'ISS et de Tiangong"
        >
          <image href="/textures/terre-2k.webp" x="0" y="0" width={L} height={H} preserveAspectRatio="none" opacity="0.75" />
          {/* Équateur et tropiques, très discrets. */}
          {[0, 23.44, -23.44].map((lat) => (
            <line
              key={lat}
              x1="0"
              x2={L}
              y1={y(lat)}
              y2={y(lat)}
              stroke="white"
              strokeOpacity={lat === 0 ? 0.18 : 0.08}
              strokeDasharray="4 6"
            />
          ))}
          <g>
            <circle cx={x(lieu.longitude)} cy={y(lieu.latitude)} r="3" fill="white" />
            <text
              x={x(lieu.longitude) + 7}
              y={y(lieu.latitude) + 4}
              fill="white"
              fontSize="13"
              className="font-mono"
              paintOrder="stroke"
              stroke="black"
              strokeWidth="3"
            >
              {lieu.nom}
            </text>
          </g>
          {traces.map((segs, i) =>
            segs.map((d, j) => (
              <path
                key={`${i}-${j}`}
                d={d}
                fill="none"
                stroke={STYLES[i % 2].trait}
                strokeWidth="2"
                strokeDasharray={i ? "6 5" : undefined}
              />
            )),
          )}
          {positions.map((p, i) =>
            p ? (
              <g key={orbites[i].nom}>
                <circle cx={x(p.lon)} cy={y(p.lat)} r="12" fill={STYLES[i % 2].point} opacity="0.18" />
                <circle cx={x(p.lon)} cy={y(p.lat)} r="6" fill={STYLES[i % 2].point} stroke="black" strokeWidth="2" />
                <text
                  x={x(p.lon) + 12}
                  y={y(p.lat) - 10}
                  fill="white"
                  fontSize="15"
                  fontWeight="600"
                  paintOrder="stroke"
                  stroke="black"
                  strokeWidth="3.5"
                >
                  {orbites[i].nom}
                </text>
              </g>
            ) : null,
          )}
        </svg>
      </figure>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {orbites.map((o, i) => {
          const p = positions[i]
          return (
            <li key={o.nom} className="panel flex items-start gap-3 p-4">
              <span aria-hidden className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: STYLES[i % 2].point }} />
              <div className="min-w-0">
                <p className="font-display font-semibold">
                  {o.nom} <span className="font-sans text-sm font-normal text-muted-foreground">· {o.description}</span>
                </p>
                <p className="mt-1 font-mono text-sm tabular-nums text-muted-foreground">
                  {p ? (
                    <>
                      {formatNumber(Math.abs(p.lat), 1)}° {p.lat >= 0 ? "N" : "S"}, {formatNumber(Math.abs(p.lon), 1)}°{" "}
                      {p.lon >= 0 ? "E" : "O"}
                      <br />
                      {formatNumber(p.altitude, 0)} km d&apos;altitude · {formatNumber(p.vitesse, 0)} km/h
                    </>
                  ) : (
                    "Calcul de la position…"
                  )}
                </p>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
