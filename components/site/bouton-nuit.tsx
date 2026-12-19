"use client"

import { useEffect, useState } from "react"
import { CLE_NUIT as CLE } from "@/lib/nuit"

/**
 * Mode nuit : tout l'écran passe en rouge. L'œil adapté à l'obscurité garde sa sensibilité,
 * car les bâtonnets de la rétine réagissent très peu au rouge profond.
 */
export function BoutonNuit() {
  const [actif, setActif] = useState(false)
  useEffect(() => setActif(document.documentElement.classList.contains("nuit")), [])

  const basculer = () => {
    const v = !actif
    document.documentElement.classList.toggle("nuit", v)
    try {
      localStorage.setItem(CLE, v ? "1" : "0")
    } catch {}
    setActif(v)
  }

  return (
    <button
      type="button"
      onClick={basculer}
      aria-pressed={actif}
      title={actif ? "Quitter le mode nuit" : "Mode nuit : écran rouge pour garder la vision nocturne"}
      className="flex h-10 w-10 items-center justify-center rounded-full border border-foreground/15 transition-colors hover:bg-foreground/5"
    >
      <span className="sr-only">Mode nuit (écran rouge)</span>
      <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4">
        <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" fill={actif ? "#ff3b30" : "none"} stroke={actif ? "#ff3b30" : "currentColor"} strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    </button>
  )
}
