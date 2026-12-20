"use client"

import { useEffect, useState } from "react"
import { ChoixLieu, useLieu } from "@/components/site/choix-lieu"
import { direction, HAUTEUR_MIN, nomPhase, type AstreCeSoir, type CielCeSoir } from "@/lib/ciel-ce-soir"
import { lectureAurores } from "@/lib/aurores"
import { LIEU_DEFAUT, type Lieu } from "@/lib/lieux"
import { formatNumber } from "@/lib/units"

const nomDe = (lieu: Lieu) => (lieu.id === "position" ? "ta position" : lieu.nom)

/** Les dates arrivent du serveur sous forme de texte : on les retransforme en dates. */
const relire = (cle: string, v: unknown) => ((cle === "date" || cle === "debut" || cle === "fin") && typeof v === "string" ? new Date(v) : v)

function CarteAstre({ a, heure }: { a: AstreCeSoir; heure: (d: Date) => string }) {
  const v = a.visibilite
  return (
    <li className={`panel p-5 ${v.visible ? "" : "opacity-70"}`}>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="font-display text-lg font-semibold">{a.nom}</h3>
        {a.magnitude !== null && <span className="font-mono text-xs text-muted-foreground">mag. {formatNumber(a.magnitude, 1)}</span>}
      </div>
      {v.visible && v.debut && v.fin && v.meilleur ? (
        <p className="mt-2 text-sm leading-relaxed text-foreground/90">
          Visible de <strong>{heure(v.debut)}</strong> à <strong>{heure(v.fin)}</strong>. Au plus haut vers {heure(v.meilleur.date)}, vers
          le <strong>{direction(v.meilleur.azimut)}</strong>, à {formatNumber(v.meilleur.hauteur, 0)}° au-dessus de l&apos;horizon.
        </p>
      ) : (
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Pas visible cette nuit : trop bas ou levé seulement en plein jour.</p>
      )}
      {a.lune && (
        <p className="mt-2 text-sm text-muted-foreground">
          {nomPhase(a.lune).replace(/^./, (c) => c.toUpperCase())}, éclairée à {formatNumber(a.lune.fraction * 100, 0)} %.
        </p>
      )}
    </li>
  )
}

/**
 * Ce qu'on voit ce soir à l'œil nu. Le serveur envoie le ciel de Lyon ; pour une autre ville, il est redemandé au serveur
 * (IMCCE), position arrondie à 10 km.
 */
export function CeSoirSelonLieu({ initial }: { initial: CielCeSoir | null }) {
  const [lieu] = useLieu()
  const defaut = lieu.latitude === LIEU_DEFAUT.latitude && lieu.longitude === LIEU_DEFAUT.longitude
  const cle = `${lieu.latitude},${lieu.longitude}`
  const [autre, setAutre] = useState<{ cle: string; ciel: CielCeSoir | null; erreur: string } | null>(null)

  useEffect(() => {
    if (defaut) return
    const ctrl = new AbortController()
    const [lat, lon] = cle.split(",")
    fetch(`/api/ciel-ce-soir?lat=${lat}&lon=${lon}`, { signal: ctrl.signal })
      .then(async (r) => {
        const j = JSON.parse(await r.text(), relire)
        if (!r.ok) throw new Error(j.erreur ?? "Erreur")
        setAutre({ cle, ciel: j, erreur: "" })
      })
      .catch((e) => {
        if (!ctrl.signal.aborted) setAutre({ cle, ciel: null, erreur: e instanceof Error ? e.message : "Erreur" })
      })
    return () => ctrl.abort()
  }, [cle, defaut])

  const ciel = defaut ? initial : autre?.cle === cle ? autre.ciel : undefined
  const heure = (d: Date) =>
    `${Number(new Intl.DateTimeFormat("fr-FR", { timeZone: lieu.fuseau, hour: "numeric", hourCycle: "h23" }).formatToParts(d).find((p) => p.type === "hour")?.value)} h`
  const jour = (d: Date) => d.toLocaleDateString("fr-FR", { timeZone: lieu.fuseau, weekday: "long", day: "numeric", month: "long" })

  return (
    <>
      <ChoixLieu className="mb-6" />
      {ciel === undefined ? (
        <p role="status" className="text-sm text-muted-foreground">
          Calcul du ciel de ce soir pour {nomDe(lieu)}…
        </p>
      ) : !ciel ? (
        <p role="status" className="encadre">
          Ces données ne sont pas disponibles pour le moment ({autre?.erreur || "le service Miriade de l'IMCCE ne répond pas"}). Réessaie un
          peu plus tard.
        </p>
      ) : (
        <>
          <p className="measure mb-6 text-sm leading-relaxed text-muted-foreground">
            {ciel.nuit ? (
              <>
                Nuit noire de {heure(ciel.nuit.debut)} à {heure(ciel.nuit.fin)} (nuit du {jour(ciel.nuit.debut)}), vue de {nomDe(lieu)}. Un
                astre est compté visible quand il dépasse {HAUTEUR_MIN}° au-dessus de l&apos;horizon. Heures locales, à l&apos;heure près.
              </>
            ) : (
              "Le ciel ne devient pas assez sombre cette nuit."
            )}
          </p>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ciel.astres.map((a) => (
              <CarteAstre key={a.nom} a={a} heure={heure} />
            ))}
          </ul>
          <p className="legende">
            Magnitude : plus elle est petite, plus l&apos;astre est brillant (Vénus atteint −4, les étoiles les plus faibles visibles en
            ville sont vers +3).
          </p>
        </>
      )}
    </>
  )
}

/** Ce que l'indice Kp veut dire pour la ville choisie. */
export function AuroresSelonLieu({ kp }: { kp: number }) {
  const [lieu] = useLieu()
  const nom = nomDe(lieu)
  const l = lectureAurores(kp, { ...lieu, nom })
  return (
    <div className="panel p-5">
      <p className="eyebrow mb-2">Depuis {nom}</p>
      <p className="font-display text-xl font-semibold">{l.niveau}</p>
      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{l.texte}</p>
    </div>
  )
}
