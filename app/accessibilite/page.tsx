import type { Metadata } from "next"
import { breadcrumbLd, pageMeta } from "@/lib/seo"
import { JsonLd } from "@/components/site/json-ld"
import { PageHeader, PageShell } from "@/components/site/page-shell"

export const metadata: Metadata = pageMeta({
  title: "Déclaration d’accessibilité",
  description: "Accessibilité de Kosmos : état actuel, contrôles réalisés, contact pour signaler un obstacle et voies de recours.",
  path: "/accessibilite",
})

export default function AccessibilitePage() {
  return (
    <PageShell>
      <JsonLd data={breadcrumbLd([{ nom: "Déclaration d’accessibilité", path: "/accessibilite" }])} />
      <PageHeader surtitre="Informations légales" titre="Déclaration d’accessibilité" />

      <section aria-labelledby="engagement" className="mb-12">
        <h2 id="engagement" className="text-h2 mb-5">Engagement</h2>
        <p className="measure mb-4">KAYZEN souhaite que Kosmos soit utilisable par toutes les personnes, y compris celles qui naviguent au clavier, avec un lecteur d’écran ou en agrandissant le texte. Cette déclaration est publiée par bonne pratique.</p>
      </section>

      <section aria-labelledby="etat" className="mb-12">
        <h2 id="etat" className="text-h2 mb-5">État de conformité</h2>
        <p className="measure mb-4">Kosmos n’a pas encore fait l’objet d’un audit complet selon le RGAA 4.1.2. Aucun taux de conformité ne peut donc être annoncé à ce jour.</p>
      </section>

      <section aria-labelledby="controles" className="mb-12">
        <h2 id="controles" className="text-h2 mb-5">Contrôles</h2>
        <p className="measure mb-4">La page d’accueil est contrôlée automatiquement avec Konforme, l’outil d’audit de KAYZEN. Un contrôle automatique ne couvre qu’une partie des critères : il ne remplace pas un audit humain.</p>
      </section>

      <section aria-labelledby="contact" className="mb-12">
        <h2 id="contact" className="text-h2 mb-5">Signaler un obstacle</h2>
        <p className="measure mb-4">Un contenu ou une fonction vous est inaccessible ? Écrivez-nous en indiquant la page et la difficulté rencontrée. Nous vous répondrons et chercherons une solution ou un autre moyen d’accès.</p>
        <p className="measure mb-4">Adresse électronique : <a href="mailto:contact@kayzen-lyon.fr" className="lien">contact@kayzen-lyon.fr</a>.</p>
      </section>

      <section aria-labelledby="recours" className="mb-12">
        <h2 id="recours" className="text-h2 mb-5">Voies de recours</h2>
        <p className="measure mb-4">Si notre réponse ne vous convient pas, vous pouvez saisir le Défenseur des droits, en ligne ou par courrier : Défenseur des droits, Libre réponse 71120, 75342 Paris CEDEX 07.</p>
        <p className="measure mb-4"><a href="https://formulaire.defenseurdesdroits.fr/" className="lien">Formulaire en ligne du Défenseur des droits</a>.</p>
      </section>
    </PageShell>
  )
}
