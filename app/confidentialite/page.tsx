import type { Metadata } from "next"
import { breadcrumbLd, pageMeta } from "@/lib/seo"
import { JsonLd } from "@/components/site/json-ld"
import { PageHeader, PageShell } from "@/components/site/page-shell"

export const metadata: Metadata = pageMeta({
  title: "Confidentialité",
  description: "Ce que Kosmos garde dans ton navigateur, ce qui est transmis pour les calculs du ciel, et tes droits sur tes données.",
  path: "/confidentialite",
})

export default function ConfidentialitePage() {
  return (
    <PageShell>
      <JsonLd data={breadcrumbLd([{ nom: "Confidentialité", path: "/confidentialite" }])} />
      <PageHeader surtitre="Informations légales" titre="Confidentialité">
        Kosmos n&apos;a ni compte, ni publicité, ni cookie. Voici ce qui se passe quand tu l&apos;utilises.
      </PageHeader>

      <section aria-labelledby="navigateur" className="mb-12">
        <h2 id="navigateur" className="text-h2 mb-4">Ce qui reste dans ton navigateur</h2>
        <p className="measure">
          La ville choisie, tes scores au quiz et le mode nuit sont enregistrés sur ton appareil. Tu peux les effacer en vidant les données
          du site dans ton navigateur.
        </p>
      </section>

      <section aria-labelledby="position" className="mb-12">
        <h2 id="position" className="text-h2 mb-4">Ta position</h2>
        <p className="measure">
          Elle n&apos;est demandée que si tu cliques sur le bouton prévu, et elle est arrondie à environ 10 km. Pour calculer le ciel ou la météo
          de ce lieu, nos serveurs transmettent ces coordonnées arrondies aux services de calcul cités sur la page Sources, sans ton
          adresse IP.
        </p>
      </section>

      <section aria-labelledby="audience" className="mb-12">
        <h2 id="audience" className="text-h2 mb-4">Mesure d&apos;audience et hébergement</h2>
        <p className="measure">
          Les visites sont comptées par Sillage, l&apos;outil de KAYZEN, sans cookie. Son fonctionnement et ses durées de conservation sont décrits
          dans la{" "}
          <a href="https://www.kayzen-lyon.com/applications/confidentialite" className="lien">
            politique de confidentialité des applications KAYZEN
          </a>
          . L&apos;hébergeur, Vercel Inc. (États-Unis), traite ton adresse IP pour afficher le site. Certaines images viennent directement des
          serveurs des agences spatiales, qui reçoivent aussi ton adresse IP.
        </p>
      </section>

      <section aria-labelledby="droits" className="mb-12">
        <h2 id="droits" className="text-h2 mb-4">Tes droits</h2>
        <p className="measure">
          Le responsable du traitement est KAYZEN. Pour accéder à tes données, les faire corriger ou effacer, ou t&apos;opposer à leur
          utilisation, écris à <a href="mailto:contact@kayzen-lyon.fr" className="lien">contact@kayzen-lyon.fr</a>. Tu peux aussi adresser une
          réclamation à la <a href="https://www.cnil.fr" className="lien">CNIL</a>.
        </p>
      </section>
    </PageShell>
  )
}
