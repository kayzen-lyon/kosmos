import type { Metadata } from "next"
import { breadcrumbLd, pageMeta } from "@/lib/seo"
import { JsonLd } from "@/components/site/json-ld"
import Quiz, { type QuizNiveau } from "@/components/quiz/quiz"
import { PageHeader, PageShell } from "@/components/site/page-shell"
import { PageSources } from "@/components/site/page-sources"
import { QUIZ } from "@/lib/quiz"
import { getSource } from "@/lib/sources"

export const metadata: Metadata = pageMeta({
  title: "Quiz",
  description:
    "Quatre niveaux de questions sur le Système solaire, la Lune, les étoiles et les galaxies, avec des réponses expliquées et sourcées.",
  path: "/quiz",
})

export default function QuizPage() {
  const niveaux: QuizNiveau[] = QUIZ.niveaux.map((n) => ({
    ...n,
    questions: n.questions.map((q) => ({
      ...q,
      sources: q.sources.map((id) => {
        const s = getSource(id)
        return { id, titre: s.titre, url: s.url }
      }),
    })),
  }))
  const ids = [...new Set(QUIZ.niveaux.flatMap((n) => n.questions.flatMap((q) => q.sources)))]

  return (
    <PageShell>
      <JsonLd data={breadcrumbLd([{ nom: "Quiz", path: "/quiz" }])} />
      <PageHeader surtitre="Outil" titre="Quiz">
        Choisis un niveau. Après chaque réponse, une explication te dit pourquoi, avec la source.
      </PageHeader>
      <Quiz niveaux={niveaux} />
      <PageSources ids={ids} />
    </PageShell>
  )
}
