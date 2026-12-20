import type { Metadata } from "next"
import Link from "next/link"
import { breadcrumbLd, pageMeta } from "@/lib/seo"
import { JsonLd } from "@/components/site/json-ld"
import { PageHeader, PageShell } from "@/components/site/page-shell"
import { PageSources } from "@/components/site/page-sources"
import { VariablesSelonLieu } from "@/components/ciel/variables-selon-lieu"

export const metadata: Metadata = pageMeta({
  title: "Étoiles variables à suivre",
  description:
    "Algol, Mira et Delta Cephei : trois étoiles dont l'éclat change à l'œil nu. Les prochains minima d'Algol pour ta ville, le prochain maximum de Mira et comment les observer.",
  path: "/ciel/etoiles-variables",
})

const ETOILES = [
  {
    nom: "Algol (Bêta Persée)",
    constellation: { slug: "perseus", nom: "Persée" },
    type: "Binaire à éclipses",
    eclat: "De 2,1 à 3,4 en quelques heures",
    texte:
      "Deux étoiles tournent l'une autour de l'autre en 2 jours 20 h 49 min. Quand la moins brillante passe devant l'autre, Algol perd les deux tiers de son éclat : la baisse dure environ 5 heures, la remontée autant. John Goodricke a compris le phénomène en 1783, à 18 ans.",
    comparer:
      "Hors éclipse, Algol est aussi brillante qu'Almach (2,1, dans Andromède). Au plus bas, elle ressemble à Rho Persée (3,3), sa voisine, ou un peu moins qu'Epsilon Persée (2,9).",
  },
  {
    nom: "Mira (Omicron Baleine)",
    constellation: { slug: "cetus", nom: "la Baleine" },
    type: "Géante rouge pulsante",
    eclat: "Vers 3 ou 4 au maximum (parfois 2), vers 9 ou 10 au minimum",
    texte:
      "Une géante rouge qui gonfle et se contracte en 11 mois environ (329 jours d'après le GCVS). Elle est visible à l'œil nu quelques mois autour de son maximum, puis disparaît : il faut des jumelles ou un télescope. Son nom veut dire « la merveilleuse ».",
    comparer: "Compare-la à Menkar (2,5), à Gamma de la Baleine (3,5) et à Delta de la Baleine (4,1).",
  },
  {
    nom: "Delta Cephei",
    constellation: { slug: "cepheus", nom: "Céphée" },
    type: "Céphéide",
    eclat: "De 3,5 à 4,4 en 5 jours 9 heures",
    texte:
      "Le modèle de toutes les céphéides. En 1912, Henrietta Leavitt a montré que leur période dit leur vraie luminosité : elles servent depuis à mesurer la distance des galaxies. Toujours au-dessus de l'horizon depuis la France.",
    comparer: "Compare-la à Zêta Céphée (3,4) et à Epsilon Céphée (4,2), toutes deux juste à côté.",
  },
]

export default function EtoilesVariablesPage() {
  return (
    <PageShell>
      <JsonLd
        data={breadcrumbLd([
          { nom: "Le ciel", path: "/ciel" },
          { nom: "Étoiles variables", path: "/ciel/etoiles-variables" },
        ])}
      />
      <PageHeader surtitre="Observer soi-même" titre="Étoiles variables à suivre">
        Certaines étoiles changent d&apos;éclat, assez pour qu&apos;on le voie à l&apos;œil nu. Il suffit de les comparer à des étoiles
        voisines dont l&apos;éclat ne change pas. Voici trois cas faciles, avec les prochaines dates pour ta ville.
      </PageHeader>

      <ul className="mb-16 grid gap-4 lg:grid-cols-3">
        {ETOILES.map((e) => (
          <li key={e.nom} className="panel p-6">
            <h2 className="font-display text-xl font-semibold">{e.nom}</h2>
            <p className="mt-1 font-mono text-xs text-muted-foreground">
              {e.type} · {e.eclat}
            </p>
            <p className="mt-3 text-sm leading-relaxed">{e.texte}</p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              <strong className="text-foreground">Pour comparer : </strong>
              {e.comparer}
            </p>
            <Link href={`/ciel/constellations/${e.constellation.slug}`} className="lien mt-3 inline-block text-sm">
              Trouver {e.constellation.nom} sur sa carte
            </Link>
          </li>
        ))}
      </ul>

      <section aria-labelledby="dates" className="mb-16">
        <h2 id="dates" className="text-h2 mb-6">
          Les prochaines dates
        </h2>
        <VariablesSelonLieu />
      </section>

      <section aria-labelledby="methode" className="encadre">
        <h2 id="methode" className="font-display text-lg font-semibold">
          Comment noter ce qu&apos;on voit
        </h2>
        <p className="mt-2 text-sm leading-relaxed">
          Choisis deux étoiles de comparaison, l&apos;une un peu plus brillante, l&apos;autre un peu moins. Situe la variable entre les
          deux (« plus près de la plus faible », par exemple), note l&apos;heure, et recommence toutes les demi-heures. En reportant tes
          estimations sur un graphique, tu dessines toi-même la courbe de lumière. L&apos;AAVSO recueille les observations des amateurs du
          monde entier.
        </p>
      </section>

      <PageSources
        ids={["rasc-algol", "gcvs", "hyg", "astronomy-engine"]}
        note="Minima d'Algol : éphéméride du RASC, recoupée avec le calculateur de Sky & Telescope. Mira et Delta Cephei : GCVS 5.1. Magnitudes des étoiles de comparaison : catalogue HYG. Hauteurs et nuit noire : astronomy-engine."
      />
    </PageShell>
  )
}
