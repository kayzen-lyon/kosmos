import type { Metadata } from "next"
import Link from "next/link"
import { breadcrumbLd, pageMeta } from "@/lib/seo"
import { JsonLd } from "@/components/site/json-ld"
import { PageHeader, PageShell } from "@/components/site/page-shell"
import { PageSources } from "@/components/site/page-sources"
import { fetchImagesSemaine, NOM_SOURCE } from "@/lib/images-semaine"

export const revalidate = 21600

export const metadata: Metadata = pageMeta({
  title: "Images de la semaine : Hubble, Webb et l'ESO",
  description:
    "Les dernières images des télescopes Hubble et James Webb et des observatoires de l'ESO, avec leurs légendes en français et leurs crédits.",
  path: "/images-de-la-semaine",
})

const dateFr = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })

export default async function ImagesSemainePage() {
  const { images, fluxEnPanne } = await fetchImagesSemaine()
  return (
    <PageShell>
      <JsonLd data={breadcrumbLd([{ nom: "Images de la semaine", path: "/images-de-la-semaine" }])} />
      <PageHeader surtitre="Les grands télescopes" titre="Images de la semaine">
        Chaque semaine, l&apos;observatoire européen austral (ESO) publie une photo ; chaque mois, les équipes européennes de Hubble et de
        Webb choisissent une image. Les voici, avec une légende en français rédigée par Kosmos à partir des textes originaux.
      </PageHeader>

      {fluxEnPanne.length > 0 && (
        <p role="status" className="encadre mb-8">
          Un des sites d&apos;origine ne répond pas en ce moment : les images les plus récentes arriveront plus tard.
        </p>
      )}

      <ul className="grid gap-8 md:grid-cols-2">
        {images.map((i, n) => (
          <li key={i.id}>
            <figure className="panel h-full overflow-hidden">
              <a href={i.lien} target="_blank" rel="noopener noreferrer" className="block bg-black">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={i.image}
                  alt={i.titre ?? "Nouvelle image, légende en français à venir"}
                  className="aspect-[4/3] w-full object-contain"
                  loading={n < 2 ? "eager" : "lazy"}
                  decoding="async"
                />
              </a>
              <figcaption className="p-5">
                <p className="font-mono text-xs text-muted-foreground">
                  {NOM_SOURCE[i.source]} · {dateFr(i.date)}
                </p>
                <h2 className="mt-2 font-display text-xl font-semibold">{i.titre ?? "Nouvelle image"}</h2>
                <p className="mt-2 text-sm leading-relaxed">
                  {i.legende ?? "La légende en français n'est pas encore écrite. Le texte original, en anglais, est sur le site d'origine."}
                </p>
                {i.lienKosmos && (
                  <Link href={i.lienKosmos.href} className="lien mt-2 inline-block text-sm">
                    {i.lienKosmos.texte}
                  </Link>
                )}
                <p className="mt-3 text-xs text-muted-foreground">
                  Crédit : {i.credit} · CC BY 4.0 ·{" "}
                  <a href={i.lien} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                    image et texte d&apos;origine
                  </a>
                </p>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>

      <PageSources
        ids={["eso-images", "esa-hubble", "esa-webb"]}
        note="Images et textes sous licence CC BY 4.0. Légendes adaptées en français par Kosmos, qui en est responsable ; le texte original fait foi. Les flux sont relus toutes les 6 heures."
      />
    </PageShell>
  )
}
