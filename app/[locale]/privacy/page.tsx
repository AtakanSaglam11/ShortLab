import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isFr = locale !== "en";
  return {
    title: isFr ? "Politique de confidentialité – Shorzy" : "Privacy Policy – Shorzy",
    description: isFr
      ? "Politique de confidentialité de Shorzy : données collectées, finalités, droits RGPD et sous-traitants."
      : "Shorzy privacy policy: data collected, purposes, GDPR rights and sub-processors.",
    robots: { index: true, follow: true },
  };
}

const LAST_UPDATE = "5 avril 2026";
const LAST_UPDATE_EN = "April 5, 2026";

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const isFr = locale !== "en";

  return (
    <div className="min-h-screen bg-white text-gray-900">
      {/* Header */}
      <header className="border-b border-gray-100 px-4 py-5 sm:px-6">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0053FF]">
              <svg className="h-3.5 w-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
            </div>
            <span className="text-sm font-bold text-gray-900">Shorzy</span>
          </Link>
          <Link href="/" className="text-sm text-gray-500 transition-colors hover:text-gray-800">
            {isFr ? "← Retour à l'accueil" : "← Back to home"}
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="mb-10">
          <h1 className="mb-2 text-3xl font-bold text-gray-900 sm:text-4xl">
            {isFr ? "Politique de confidentialité" : "Privacy Policy"}
          </h1>
          <p className="text-sm text-gray-500">
            {isFr ? `Dernière mise à jour : ${LAST_UPDATE}` : `Last updated: ${LAST_UPDATE_EN}`}
          </p>
        </div>

        <div className="space-y-10 text-sm leading-relaxed text-gray-600">

          {isFr ? (
            <>
              <section>
                <h2 className="mb-3 text-lg font-bold text-gray-900">1. Responsable du traitement</h2>
                <p>
                  Le responsable du traitement est l&apos;éditeur du site <strong className="text-gray-800">Shorzy</strong>{" "}
                  (https://shorzy.app), entrepreneur individuel établi en France.
                </p>
                <p className="mt-2">
                  Contact :{" "}
                  <a href="mailto:contact@shorzy.app" className="text-[#0053FF] hover:text-blue-700">
                    contact@shorzy.app
                  </a>
                </p>
              </section>

              <section>
                <h2 className="mb-3 text-lg font-bold text-gray-900">2. Données collectées</h2>
                <ul className="space-y-2 pl-4 list-disc list-inside">
                  <li><strong className="text-gray-800">Données de compte :</strong> adresse email, date de création</li>
                  <li><strong className="text-gray-800">Données d&apos;utilisation :</strong> URLs YouTube soumises, scripts générés, historique</li>
                  <li><strong className="text-gray-800">Données de facturation :</strong> historique des paiements via Stripe (aucune donnée de carte stockée sur nos serveurs)</li>
                  <li><strong className="text-gray-800">Données techniques :</strong> adresse IP, type de navigateur, logs d&apos;accès</li>
                </ul>
              </section>

              <section>
                <h2 className="mb-3 text-lg font-bold text-gray-900">3. Finalités et bases légales</h2>
                <ul className="space-y-2 pl-4 list-disc list-inside">
                  <li>Fourniture du service — exécution du contrat (art. 6.1.b RGPD)</li>
                  <li>Gestion des paiements — exécution du contrat + obligations légales (art. 6.1.b et 6.1.c)</li>
                  <li>Amélioration du service et sécurité — intérêt légitime (art. 6.1.f)</li>
                </ul>
              </section>

              <section>
                <h2 className="mb-3 text-lg font-bold text-gray-900">4. Durée de conservation</h2>
                <ul className="space-y-2 pl-4 list-disc list-inside">
                  <li>Données de compte : durée du compte + 3 ans après la dernière activité</li>
                  <li>Données de facturation : 10 ans (obligation comptable légale)</li>
                  <li>Logs techniques : 12 mois</li>
                </ul>
              </section>

              <section>
                <h2 className="mb-3 text-lg font-bold text-gray-900">5. Sous-traitants</h2>
                <ul className="space-y-2 pl-4 list-disc list-inside">
                  <li><strong className="text-gray-800">Supabase</strong> — authentification et base de données, conforme RGPD</li>
                  <li><strong className="text-gray-800">Stripe</strong> — paiements, conforme PCI DSS et RGPD</li>
                  <li><strong className="text-gray-800">Vercel</strong> — hébergement, transferts encadrés par clauses contractuelles types</li>
                  <li><strong className="text-gray-800">Anthropic</strong> — génération IA, sans conservation des données selon leurs CGU API</li>
                  <li><strong className="text-gray-800">Supadata</strong> — extraction de transcripts YouTube</li>
                </ul>
              </section>

              <section>
                <h2 className="mb-3 text-lg font-bold text-gray-900">6. Vos droits (RGPD)</h2>
                <p>
                  Vous disposez des droits d&apos;accès, rectification, effacement, limitation, portabilité et opposition.
                  Pour les exercer, contactez-nous à{" "}
                  <a href="mailto:contact@shorzy.app" className="text-[#0053FF] hover:text-blue-700">
                    contact@shorzy.app
                  </a>
                  . En cas de réclamation non résolue, vous pouvez saisir la{" "}
                  <strong className="text-gray-800">CNIL</strong> (www.cnil.fr).
                </p>
              </section>

              <section>
                <h2 className="mb-3 text-lg font-bold text-gray-900">7. Cookies</h2>
                <p>
                  Shorzy utilise uniquement des cookies strictement nécessaires au fonctionnement du service
                  (authentification Supabase, sécurité des paiements Stripe). Aucun cookie publicitaire ou de
                  tracking tiers n&apos;est utilisé.
                </p>
              </section>
            </>
          ) : (
            <>
              <section>
                <h2 className="mb-3 text-lg font-bold text-gray-900">1. Data Controller</h2>
                <p>
                  The data controller is the publisher of <strong className="text-gray-800">Shorzy</strong>{" "}
                  (https://shorzy.app), an individual entrepreneur established in France.
                </p>
                <p className="mt-2">
                  Contact:{" "}
                  <a href="mailto:contact@shorzy.app" className="text-[#0053FF] hover:text-blue-700">
                    contact@shorzy.app
                  </a>
                </p>
              </section>

              <section>
                <h2 className="mb-3 text-lg font-bold text-gray-900">2. Data We Collect</h2>
                <ul className="space-y-2 pl-4 list-disc list-inside">
                  <li><strong className="text-gray-800">Account data:</strong> email address, account creation date</li>
                  <li><strong className="text-gray-800">Usage data:</strong> submitted YouTube URLs, generated scripts, history</li>
                  <li><strong className="text-gray-800">Billing data:</strong> payment history via Stripe (no card data stored on our servers)</li>
                  <li><strong className="text-gray-800">Technical data:</strong> IP address, browser type, access logs</li>
                </ul>
              </section>

              <section>
                <h2 className="mb-3 text-lg font-bold text-gray-900">3. Purposes & Legal Basis</h2>
                <ul className="space-y-2 pl-4 list-disc list-inside">
                  <li>Service delivery — contract performance (GDPR art. 6.1.b)</li>
                  <li>Payment processing — contract + legal obligation (GDPR art. 6.1.b & 6.1.c)</li>
                  <li>Service improvement & security — legitimate interest (GDPR art. 6.1.f)</li>
                </ul>
              </section>

              <section>
                <h2 className="mb-3 text-lg font-bold text-gray-900">4. Retention Periods</h2>
                <ul className="space-y-2 pl-4 list-disc list-inside">
                  <li>Account data: duration of account + 3 years after last activity</li>
                  <li>Billing data: 10 years (statutory accounting requirement)</li>
                  <li>Technical logs: 12 months</li>
                </ul>
              </section>

              <section>
                <h2 className="mb-3 text-lg font-bold text-gray-900">5. Sub-processors</h2>
                <ul className="space-y-2 pl-4 list-disc list-inside">
                  <li><strong className="text-gray-800">Supabase</strong> — authentication & database, GDPR-compliant</li>
                  <li><strong className="text-gray-800">Stripe</strong> — payments, PCI DSS & GDPR-compliant</li>
                  <li><strong className="text-gray-800">Vercel</strong> — hosting, transfers covered by Standard Contractual Clauses</li>
                  <li><strong className="text-gray-800">Anthropic</strong> — AI generation, no data retention per their API terms</li>
                  <li><strong className="text-gray-800">Supadata</strong> — YouTube transcript extraction</li>
                </ul>
              </section>

              <section>
                <h2 className="mb-3 text-lg font-bold text-gray-900">6. Your Rights (GDPR)</h2>
                <p>
                  You have the right to access, rectify, erase, restrict, port, and object to the processing of your data.
                  To exercise these rights, contact us at{" "}
                  <a href="mailto:contact@shorzy.app" className="text-[#0053FF] hover:text-blue-700">
                    contact@shorzy.app
                  </a>
                  . If your complaint is unresolved, you may contact the{" "}
                  <strong className="text-gray-800">CNIL</strong> (France&apos;s data protection authority) at www.cnil.fr.
                </p>
              </section>

              <section>
                <h2 className="mb-3 text-lg font-bold text-gray-900">7. Cookies</h2>
                <p>
                  Shorzy uses only strictly necessary cookies for service operation (Supabase authentication,
                  Stripe payment security). No third-party advertising or tracking cookies are used.
                </p>
              </section>
            </>
          )}

        </div>

        {/* Footer */}
        <div className="mt-14 border-t border-gray-100 pt-8 text-center">
          <p className="text-xs text-gray-400">
            {isFr
              ? `Pour la version complète des mentions légales et CGV, voir `
              : `For the full legal notice and terms, see `}
            <Link href="/mentions-legales" className="text-[#0053FF] hover:text-blue-700">
              {isFr ? "Mentions légales & CGV" : "Legal Notice & Terms"}
            </Link>
          </p>
          <Link href="/" className="mt-3 inline-block text-sm text-[#0053FF] hover:text-blue-700">
            {isFr ? "← Retour à l'accueil" : "← Back to home"}
          </Link>
        </div>
      </main>
    </div>
  );
}
