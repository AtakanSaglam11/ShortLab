import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Mentions légales & CGV",
  description:
    "Mentions légales, conditions générales de vente et politique de confidentialité de Shorzy.",
};

const LAST_UPDATE = "5 avril 2026";

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className="mb-4 text-xl font-bold text-gray-900">{title}</h2>
      <div className="space-y-3 text-sm leading-relaxed text-gray-600">{children}</div>
    </section>
  );
}

function Anchor({ id, label }: { id: string; label: string }) {
  return (
    <a href={`#${id}`} className="text-[#0053FF] hover:text-blue-700 transition-colors">
      {label}
    </a>
  );
}

export default function MentionsLegalesPage() {
  return (
    <div className="min-h-screen bg-white text-gray-900">
      {/* Header */}
      <header className="border-b border-gray-100 px-4 py-5 sm:px-6">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0053FF]">
              <svg className="h-3.5 w-3.5 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
            </div>
            <span className="text-sm font-bold text-gray-900">Shorzy</span>
          </Link>
          <Link href="/" className="text-sm text-gray-500 transition-colors hover:text-gray-800">
            ← Retour à l&apos;accueil
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        {/* Title */}
        <div className="mb-10">
          <h1 className="mb-2 text-3xl font-bold text-gray-900 sm:text-4xl">Mentions légales & CGV</h1>
          <p className="text-sm text-gray-600">Dernière mise à jour : {LAST_UPDATE}</p>
        </div>

        {/* Table of contents */}
        <nav className="mb-12 rounded-2xl border border-gray-200 bg-gray-50 p-5">
          <p className="mb-3 text-xs font-bold uppercase tracking-widest text-gray-600">Sommaire</p>
          <ol className="grid gap-1.5 text-sm sm:grid-cols-2">
            {[
              { id: "editeur", label: "1. Identité de l'éditeur" },
              { id: "hebergement", label: "2. Hébergement" },
              { id: "propriete-intellectuelle", label: "3. Propriété intellectuelle" },
              { id: "donnees-personnelles", label: "4. Données personnelles (RGPD)" },
              { id: "cgv", label: "5. Conditions d'abonnement et de remboursement" },
              { id: "cookies", label: "6. Cookies" },
              { id: "responsabilite", label: "7. Limitation de responsabilité" },
              { id: "droit-applicable", label: "8. Droit applicable" },
            ].map(({ id, label }) => (
              <li key={id}>
                <Anchor id={id} label={label} />
              </li>
            ))}
          </ol>
        </nav>

        {/* Sections */}
        <div className="space-y-12">

          <Section id="editeur" title="1. Identité de l'éditeur">
            <p>
              Le site <strong className="text-gray-800">Shorzy</strong> (accessible à l&apos;adresse{" "}
              <strong className="text-gray-800">https://short-lab.vercel.app</strong>) est édité par un entrepreneur
              individuel.
            </p>
            <ul className="space-y-1 pl-4 list-disc list-inside">
              <li><strong className="text-gray-800">Nom du site :</strong> Shorzy</li>
              <li><strong className="text-gray-800">Contact :</strong> contact@shorzy.app</li>
              <li><strong className="text-gray-800">Statut :</strong> Entrepreneur individuel (EI)</li>
              <li><strong className="text-gray-800">Pays d&apos;établissement :</strong> France</li>
            </ul>
            <p>
              Pour toute question relative aux présentes mentions légales, vous pouvez nous contacter à l&apos;adresse :{" "}
              <a href="mailto:contact@shorzy.app" className="text-[#0053FF] hover:text-blue-700">
                contact@shorzy.app
              </a>
            </p>
          </Section>

          <Section id="hebergement" title="2. Hébergement">
            <p>Le site Shorzy est hébergé par :</p>
            <ul className="space-y-1 pl-4 list-disc list-inside">
              <li><strong className="text-gray-800">Société :</strong> Vercel Inc.</li>
              <li><strong className="text-gray-800">Adresse :</strong> 340 Pine Street, Suite 701, San Francisco, CA 94104, États-Unis</li>
              <li><strong className="text-gray-800">Site web :</strong> https://vercel.com</li>
            </ul>
            <p>
              Les données sont traitées dans des centres de données conformes aux standards de sécurité internationaux.
              Vercel respecte le RGPD via ses mécanismes de transfert adéquats (clauses contractuelles types).
            </p>
          </Section>

          <Section id="propriete-intellectuelle" title="3. Propriété intellectuelle">
            <p>
              L&apos;ensemble des éléments constituant le site Shorzy (design, textes, logiciels, images, logos,
              architecture) est la propriété exclusive de l&apos;éditeur ou fait l&apos;objet d&apos;une licence
              d&apos;utilisation.
            </p>
            <p>
              Toute reproduction, représentation, modification, publication ou adaptation de tout ou partie de ces
              éléments, quel que soit le moyen ou le procédé utilisé, est interdite sans autorisation écrite préalable.
            </p>
            <p>
              Les scripts générés par Shorzy à partir de vos vidéos YouTube vous appartiennent entièrement. En
              utilisant le service, vous accordez à Shorzy une licence limitée, non exclusive et non transférable
              pour traiter les transcripts aux seules fins de générer les scripts demandés.
            </p>
            <p>
              YouTube est une marque déposée de Google LLC. Shorzy n&apos;est affilié à YouTube ou Google d&apos;aucune
              manière.
            </p>
          </Section>

          <Section id="donnees-personnelles" title="4. Données personnelles (RGPD)">
            <h3 className="font-semibold text-gray-800">4.1 Responsable du traitement</h3>
            <p>
              L&apos;éditeur de Shorzy est responsable du traitement de vos données personnelles. Contact :{" "}
              <a href="mailto:contact@shorzy.app" className="text-[#0053FF] hover:text-blue-700">
                contact@shorzy.app
              </a>
            </p>

            <h3 className="font-semibold text-gray-800">4.2 Données collectées</h3>
            <p>Shorzy collecte les données suivantes :</p>
            <ul className="space-y-1 pl-4 list-disc list-inside">
              <li><strong className="text-gray-800">Données de compte :</strong> adresse email, date de création du compte</li>
              <li><strong className="text-gray-800">Données d&apos;utilisation :</strong> URLs YouTube soumises, scripts générés, historique des générations</li>
              <li><strong className="text-gray-800">Données de facturation :</strong> historique des paiements (via Stripe — aucune donnée de carte bancaire n&apos;est stockée sur nos serveurs)</li>
              <li><strong className="text-gray-800">Données techniques :</strong> adresse IP, type de navigateur, logs d&apos;accès</li>
            </ul>

            <h3 className="font-semibold text-gray-800">4.3 Finalités et bases légales</h3>
            <ul className="space-y-1 pl-4 list-disc list-inside">
              <li>Fourniture du service : exécution du contrat (art. 6.1.b RGPD)</li>
              <li>Gestion des paiements : exécution du contrat + obligations légales (art. 6.1.b et 6.1.c)</li>
              <li>Amélioration du service et sécurité : intérêt légitime (art. 6.1.f)</li>
              <li>Communications de service : exécution du contrat</li>
            </ul>

            <h3 className="font-semibold text-gray-800">4.4 Durée de conservation</h3>
            <ul className="space-y-1 pl-4 list-disc list-inside">
              <li>Données de compte : pendant la durée du compte, puis 3 ans après la dernière activité</li>
              <li>Données de facturation : 10 ans (obligation comptable légale)</li>
              <li>Logs techniques : 12 mois</li>
            </ul>

            <h3 className="font-semibold text-gray-800">4.5 Sous-traitants</h3>
            <p>Shorzy utilise les sous-traitants suivants :</p>
            <ul className="space-y-1 pl-4 list-disc list-inside">
              <li><strong className="text-gray-800">Supabase</strong> (authentification et base de données) — conforme RGPD</li>
              <li><strong className="text-gray-800">Stripe</strong> (paiements) — conforme PCI DSS et RGPD</li>
              <li><strong className="text-gray-800">Vercel</strong> (hébergement) — transferts encadrés par CCT</li>
              <li><strong className="text-gray-800">Anthropic</strong> (génération IA) — données traitées sans conservation selon les CGU d&apos;Anthropic API</li>
              <li><strong className="text-gray-800">Supadata</strong> (extraction de transcripts YouTube) — utilisé ponctuellement pour le traitement des requêtes</li>
            </ul>

            <h3 className="font-semibold text-gray-800">4.6 Vos droits</h3>
            <p>
              Conformément au RGPD, vous disposez des droits suivants : accès, rectification, effacement,
              limitation, portabilité, opposition. Pour exercer ces droits, contactez-nous à{" "}
              <a href="mailto:contact@shorzy.app" className="text-[#0053FF] hover:text-blue-700">
                contact@shorzy.app
              </a>
              . En cas de réclamation non résolue, vous pouvez saisir la{" "}
              <strong className="text-gray-800">CNIL</strong> (www.cnil.fr).
            </p>
          </Section>

          <Section id="cgv" title="5. Conditions d'abonnement et de remboursement">
            <h3 className="font-semibold text-gray-800">5.1 Description du service</h3>
            <p>
              Shorzy est un service en ligne (SaaS) permettant de générer des scripts de vidéos courtes à partir
              de transcripts YouTube. Le service fonctionne sur la base de crédits consommés à chaque génération.
            </p>

            <h3 className="font-semibold text-gray-800">5.2 Offres et tarification</h3>
            <ul className="space-y-1 pl-4 list-disc list-inside">
              <li><strong className="text-gray-800">Essai gratuit :</strong> 1 crédit d&apos;essai offert à l&apos;inscription, non renouvelé — 1 script par génération</li>
              <li><strong className="text-gray-800">Plan Starter :</strong> 10€/mois TTC — 15 crédits renouvelés mensuellement — 5 scripts par génération</li>
              <li><strong className="text-gray-800">Plan Pro :</strong> 35€/mois TTC — 50 crédits renouvelés mensuellement — 10 scripts par génération</li>
            </ul>
            <p>Les prix sont indiqués en euros TTC. La TVA applicable est celle en vigueur selon la législation française.</p>

            <h3 className="font-semibold text-gray-800">5.3 Abonnements</h3>
            <p>
              Les abonnements (Starter, Pro) sont à renouvellement automatique mensuel. Vous pouvez résilier à tout
              moment depuis votre espace Facturation. La résiliation prend effet à la fin de la période d&apos;abonnement
              en cours. Aucun remboursement prorata temporis n&apos;est effectué pour les jours restants.
            </p>

            <h3 className="font-semibold text-gray-800">5.4 Droit de rétractation et remboursements</h3>
            <p>
              Conformément à l&apos;article L221-28 du Code de la consommation, le droit de rétractation de 14 jours
              ne s&apos;applique pas aux contenus numériques fournis immédiatement après achat avec accord exprès du
              consommateur.
            </p>
            <p>
              Cependant, en cas de dysfonctionnement avéré du service empêchant toute utilisation, et après contact
              avec notre support, un remboursement ou avoir peut être accordé à notre discrétion. Pour toute
              réclamation : <a href="mailto:contact@shorzy.app" className="text-[#0053FF] hover:text-blue-700">contact@shorzy.app</a>
            </p>

            <h3 className="font-semibold text-gray-800">5.5 Disponibilité du service</h3>
            <p>
              Shorzy s&apos;engage à maintenir une disponibilité du service de 99% sur une base mensuelle hors
              maintenances planifiées. En cas d&apos;interruption significative non planifiée, des crédits de
              compensation peuvent être accordés.
            </p>
          </Section>

          <Section id="cookies" title="6. Cookies">
            <p>Shorzy utilise des cookies strictement nécessaires au fonctionnement du service :</p>
            <ul className="space-y-2 pl-4 list-disc list-inside">
              <li>
                <strong className="text-gray-800">Cookies d&apos;authentification Supabase :</strong> permettent de
                maintenir votre session connectée. Durée : session + 7 jours. Essentiels au service.
              </li>
              <li>
                <strong className="text-gray-800">Cookies Stripe :</strong> utilisés lors du processus de paiement
                pour la sécurité des transactions.
              </li>
            </ul>
            <p>
              Aucun cookie de tracking ou publicitaire tiers n&apos;est utilisé. Ces cookies étant strictement
              nécessaires au fonctionnement du service, ils ne requièrent pas de consentement préalable selon
              l&apos;article 82 de la loi Informatique et Libertés.
            </p>
          </Section>

          <Section id="responsabilite" title="7. Limitation de responsabilité">
            <p>
              Shorzy est un outil d&apos;assistance à la création de contenu. Les scripts générés sont produits
              par intelligence artificielle et peuvent contenir des inexactitudes. L&apos;utilisateur est seul
              responsable de l&apos;utilisation des scripts générés et de leur conformité avec la législation
              applicable (droits d&apos;auteur, droit à l&apos;image, etc.).
            </p>
            <p>
              Shorzy ne garantit pas que les scripts générés seront viraux, performants ou adaptés à un usage
              particulier. La performance du contenu dépend de nombreux facteurs extérieurs à notre contrôle.
            </p>
            <p>
              La responsabilité de Shorzy ne pourra être engagée en cas de : indisponibilité temporaire du
              service, force majeure, utilisation non conforme aux présentes CGU, contenu généré à partir de
              vidéos tierces dont vous ne détenez pas les droits.
            </p>
            <p>
              En tout état de cause, notre responsabilité est limitée au montant payé au cours des 3 derniers mois
              précédant le fait générateur.
            </p>
          </Section>

          <Section id="droit-applicable" title="8. Droit applicable et juridiction">
            <p>
              Les présentes mentions légales et CGV sont soumises au droit français. En cas de litige, les parties
              s&apos;engagent à rechercher une solution amiable avant tout recours judiciaire.
            </p>
            <p>
              Pour les consommateurs, vous pouvez avoir recours à la médiation de la consommation. Conformément
              à l&apos;ordonnance n°2015-1033 du 20 août 2015, tout litige de consommation peut faire l&apos;objet
              d&apos;un règlement extrajudiciaire via la plateforme européenne de règlement en ligne des litiges :{" "}
              <a
                href="https://ec.europa.eu/consumers/odr"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#0053FF] hover:text-blue-700"
              >
                https://ec.europa.eu/consumers/odr
              </a>
            </p>
            <p>
              À défaut d&apos;accord amiable, les tribunaux compétents seront ceux du ressort du domicile du
              défendeur ou, pour les litiges commerciaux, les tribunaux français.
            </p>
          </Section>

        </div>

        {/* Footer */}
        <div className="mt-16 border-t border-gray-100 pt-8 text-center">
          <p className="text-xs text-gray-600">
            © {new Date().getFullYear()} Shorzy — Dernière mise à jour : {LAST_UPDATE}
          </p>
          <Link href="/" className="mt-2 inline-block text-sm text-[#0053FF] hover:text-blue-700">
            ← Retour à l&apos;accueil
          </Link>
        </div>
      </main>
    </div>
  );
}
