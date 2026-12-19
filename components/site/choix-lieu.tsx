"use client"

import { useCallback, useEffect, useState, useSyncExternalStore } from "react"
import { MapPin } from "lucide-react"
import { LIEU_DEFAUT, lieuGeolocalise, VILLES, type Lieu } from "@/lib/lieux"

const CLE = "kosmos:lieu"
const EVENEMENT = "kosmos:lieu"

function lire(): Lieu {
  try {
    const brut = localStorage.getItem(CLE)
    if (!brut) return LIEU_DEFAUT
    const l = JSON.parse(brut) as Lieu
    if (typeof l.latitude === "number" && typeof l.longitude === "number" && typeof l.fuseau === "string") return l
  } catch {}
  return LIEU_DEFAUT
}

let courant: Lieu | null = null
const abonner = (cb: () => void) => {
  const f = () => {
    courant = lire()
    cb()
  }
  window.addEventListener(EVENEMENT, f)
  window.addEventListener("storage", f)
  return () => {
    window.removeEventListener(EVENEMENT, f)
    window.removeEventListener("storage", f)
  }
}
const instantane = () => (courant ??= lire())

/** Lieu d'observation choisi, partagé entre les pages et gardé dans le navigateur (rien n'est envoyé à un serveur). */
export function useLieu(): [Lieu, (l: Lieu) => void] {
  const lieu = useSyncExternalStore(abonner, instantane, () => LIEU_DEFAUT)
  const choisir = useCallback((l: Lieu) => {
    localStorage.setItem(CLE, JSON.stringify(l))
    courant = l
    window.dispatchEvent(new Event(EVENEMENT))
  }, [])
  return [lieu, choisir]
}

/** Sélecteur de ville, avec la géolocalisation en option (position arrondie à 10 km). */
export function ChoixLieu({ className = "" }: { className?: string }) {
  const [lieu, choisir] = useLieu()
  const [etat, setEtat] = useState<"" | "recherche" | "refus">("")
  const [monte, setMonte] = useState(false)
  useEffect(() => setMonte(true), [])

  const geolocaliser = () => {
    if (!("geolocation" in navigator)) return setEtat("refus")
    setEtat("recherche")
    navigator.geolocation.getCurrentPosition(
      (p) => {
        choisir(lieuGeolocalise(p.coords.latitude, p.coords.longitude, Intl.DateTimeFormat().resolvedOptions().timeZone))
        setEtat("")
      },
      () => setEtat("refus"),
      { maximumAge: 3_600_000, timeout: 15_000 },
    )
  }

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <label htmlFor="choix-lieu" className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <MapPin aria-hidden className="h-4 w-4" />
        Lieu d&apos;observation
      </label>
      <select
        id="choix-lieu"
        className="champ min-h-9"
        value={monte ? lieu.id : LIEU_DEFAUT.id}
        onChange={(e) => {
          const v = VILLES.find((x) => x.id === e.target.value)
          if (v) choisir(v)
        }}
      >
        {lieu.id === "position" && monte && (
          <option value="position">
            Ma position ({lieu.latitude.toFixed(1)}°, {lieu.longitude.toFixed(1)}°)
          </option>
        )}
        {VILLES.map((v) => (
          <option key={v.id} value={v.id}>
            {v.nom}
          </option>
        ))}
      </select>
      <button type="button" className="btn-outil" onClick={geolocaliser} disabled={etat === "recherche"}>
        {etat === "recherche" ? "Recherche…" : "Me localiser"}
      </button>
      {etat === "refus" && (
        <span role="status" className="text-xs text-muted-foreground">
          Position indisponible : choisis une ville.
        </span>
      )}
    </div>
  )
}
