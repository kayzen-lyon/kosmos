import Link from "next/link"
import { PARCOURS } from "@/lib/nav"

/** Bas de page d'une étape du parcours : étape précédente et étape suivante, dans l'ordre « du proche au lointain ». */
export function SuiteParcours({ actuel }: { actuel: string }) {
  const i = PARCOURS.findIndex((p) => p.href === actuel)
  if (i < 0) return null
  const prec = PARCOURS[i - 1]
  const suiv = PARCOURS[i + 1]
  return (
    <nav aria-label="Suite du parcours" className="mt-20 border-t border-hairline pt-10">
      <p className="eyebrow mb-5">
        Étape {String(i + 1).padStart(2, "0")} sur {String(PARCOURS.length).padStart(2, "0")}
      </p>
      <div className="grid gap-px overflow-hidden rounded-carte border border-hairline bg-[hsl(var(--hairline))] sm:grid-cols-2">
        {prec ? (
          <Link href={prec.href} className="group bg-background p-6 transition-colors hover:bg-card sm:p-8">
            <span className="text-sm text-muted-foreground">← Étape précédente</span>
            <span className="mt-2 block font-display text-2xl font-bold tracking-tight transition-transform duration-300 ease-sortie group-hover:-translate-x-1">
              {prec.titre}
            </span>
            <span className="mt-1 block text-sm text-muted-foreground">{prec.description}</span>
          </Link>
        ) : (
          <Link href="/" className="group bg-background p-6 transition-colors hover:bg-card sm:p-8">
            <span className="text-sm text-muted-foreground">← Retour</span>
            <span className="mt-2 block font-display text-2xl font-bold tracking-tight">Accueil</span>
            <span className="mt-1 block text-sm text-muted-foreground">Le parcours complet, en huit étapes.</span>
          </Link>
        )}
        {suiv ? (
          <Link href={suiv.href} className="group bg-background p-6 text-right transition-colors hover:bg-card sm:p-8">
            <span className="text-sm text-muted-foreground">Étape suivante →</span>
            <span className="mt-2 block font-display text-2xl font-bold tracking-tight transition-transform duration-300 ease-sortie group-hover:translate-x-1">
              {suiv.titre}
            </span>
            <span className="mt-1 block text-sm text-muted-foreground">{suiv.description}</span>
          </Link>
        ) : (
          <Link href="/quiz" className="group bg-background p-6 text-right transition-colors hover:bg-card sm:p-8">
            <span className="text-sm text-muted-foreground">Parcours terminé →</span>
            <span className="mt-2 block font-display text-2xl font-bold tracking-tight">Tester tes connaissances</span>
            <span className="mt-1 block text-sm text-muted-foreground">Le quiz, sur quatre niveaux.</span>
          </Link>
        )}
      </div>
    </nav>
  )
}
