"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { Search } from "lucide-react"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"

type Entree = [string, string, string, string, string?]

const ORDRE = ["Pages", "Planètes", "Constellations", "Ciel profond", "Étoiles", "Glossaire"]
let index: Promise<Entree[]> | null = null
const charger = () => (index ??= fetch("/recherche.json").then((r) => (r.ok ? r.json() : [])))

/** Sans accents ni majuscules, pour que « betelgeuse » trouve « Bételgeuse ». */
const plier = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()

/** Recherche dans tout le site : pages, planètes, constellations, objets de Messier, étoiles, glossaire. Raccourci Ctrl+K ou « / ». */
export function Recherche() {
  const [ouvert, setOuvert] = useState(false)
  const [entrees, setEntrees] = useState<Entree[] | null>(null)
  const [q, setQ] = useState("")
  const router = useRouter()

  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      const cible = e.target as HTMLElement
      const saisie = cible.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(cible.tagName)
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !saisie)) {
        e.preventDefault()
        setOuvert((o) => !o)
      }
    }
    window.addEventListener("keydown", f)
    return () => window.removeEventListener("keydown", f)
  }, [])

  useEffect(() => {
    if (ouvert && !entrees) charger().then(setEntrees, () => setEntrees([]))
  }, [ouvert, entrees])

  const resultats = useMemo(() => {
    if (!entrees) return []
    const mots = plier(q).split(/\s+/).filter(Boolean)
    if (!mots.length) return entrees.filter((e) => e[0] === "Pages")
    const notes: [Entree, number][] = []
    for (const e of entrees) {
      const titre = plier(e[1])
      const tout = `${titre} ${plier(e[2])} ${plier(e[4] ?? "")}`
      if (!mots.every((m) => tout.includes(m))) continue
      const n = (titre.startsWith(mots[0]) ? 0 : titre.includes(mots[0]) ? 1 : 2) + ORDRE.indexOf(e[0]) * 0.1
      notes.push([e, n])
    }
    return notes
      .sort((a, b) => a[1] - b[1])
      .slice(0, 40)
      .map(([e]) => e)
  }, [entrees, q])

  const groupes = ORDRE.map((g) => [g, resultats.filter((e) => e[0] === g)] as const).filter(([, l]) => l.length)

  return (
    <>
      <button
        type="button"
        onClick={() => setOuvert(true)}
        onPointerEnter={() => void charger()}
        className="flex min-h-10 items-center gap-2 rounded-full border border-foreground/15 px-3 py-2 text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground"
        aria-keyshortcuts="Control+K"
      >
        <Search aria-hidden className="h-4 w-4" />
        <span className="sr-only lg:not-sr-only">Rechercher</span>
        <kbd aria-hidden className="hidden rounded border border-foreground/15 px-1.5 font-mono text-[0.6875rem] lg:inline">Ctrl K</kbd>
      </button>

      <Dialog
        open={ouvert}
        onOpenChange={(o) => {
          setOuvert(o)
          if (!o) setQ("")
        }}
      >
        <DialogContent className="top-[12vh] max-w-xl translate-y-0 overflow-hidden p-0 data-[state=closed]:slide-out-to-top-[2%] data-[state=open]:slide-in-from-top-[2%]">
          <DialogTitle className="sr-only">Rechercher dans Kosmos</DialogTitle>
          <DialogDescription className="sr-only">
            Tape le nom d&apos;une planète, d&apos;une étoile, d&apos;une constellation, d&apos;un objet de Messier ou d&apos;un mot du glossaire.
          </DialogDescription>
          <Command shouldFilter={false} label="Rechercher dans Kosmos" className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-muted-foreground">
            <CommandInput value={q} onValueChange={setQ} placeholder="Bételgeuse, Orion, M31, Jupiter, nébuleuse…" className="h-12 text-base" />
            <CommandList className="max-h-[60vh]">
              {entrees === null ? (
                <p className="p-6 text-center text-sm text-muted-foreground">Chargement…</p>
              ) : (
                <CommandEmpty>Aucun résultat pour « {q} ».</CommandEmpty>
              )}
              {groupes.map(([g, liste]) => (
                <CommandGroup key={g} heading={g}>
                  {liste.map((e) => (
                    <CommandItem
                      key={e[3] + e[1]}
                      value={e[3] + e[1]}
                      onSelect={() => {
                        setOuvert(false)
                        setQ("")
                        router.push(e[3])
                      }}
                      className="flex cursor-pointer flex-col items-start gap-0.5 rounded-lg data-[selected=true]:bg-foreground/10 data-[selected=true]:text-foreground"
                    >
                      <span>{e[1]}</span>
                      <span className="line-clamp-1 text-xs text-muted-foreground">{e[2]}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              ))}
            </CommandList>
            <p className="border-t border-hairline px-4 py-2 text-[0.6875rem] text-muted-foreground">
              ↑ ↓ pour choisir · Entrée pour ouvrir · Échap pour fermer
            </p>
          </Command>
        </DialogContent>
      </Dialog>
    </>
  )
}
