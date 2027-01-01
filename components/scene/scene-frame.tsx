"use client"

import { useEffect, useState, type ReactNode } from "react"
import { apresPremierAffichage } from "@/lib/first-display"

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas")
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"))
  } catch {
    return false
  }
}

/**
 * Cadre commun des scènes 3D : vérifie WebGL et affiche sinon un repli texte.
 * Chaque scène fournit aussi sa propre alternative textuelle (liste d'objets), visible en permanence.
 */
export function SceneFrame({
  label,
  children,
  fallback,
  className = "",
}: {
  label: string
  children: ReactNode
  fallback: ReactNode
  className?: string
}) {
  const [webgl, setWebgl] = useState<boolean | null>(null)
  useEffect(() => apresPremierAffichage(() => setWebgl(hasWebGL())), [])

  return (
    <section aria-label={label} className={`relative overflow-hidden bg-black ${className}`}>
      {webgl === null && <SceneLoading />}
      {webgl === false && (
        <div role="status" className="flex h-full items-center justify-center p-6 text-center text-muted-foreground">
          <div className="max-w-md space-y-2">
            <p className="font-semibold text-foreground">La 3D n&apos;est pas disponible sur cet appareil (WebGL désactivé).</p>
            {fallback}
          </div>
        </div>
      )}
      {webgl && children}
    </section>
  )
}

export function SceneLoading({ texte = "Chargement de la scène 3D…" }: { texte?: string }) {
  return (
    <div role="status" className="absolute inset-0 flex items-center justify-center bg-black">
      <div className="text-center">
        <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border border-foreground/15 border-t-accent" />
        <p className="text-sm text-muted-foreground">{texte}</p>
      </div>
    </div>
  )
}
