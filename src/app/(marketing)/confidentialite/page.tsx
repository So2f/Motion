import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Confidentialité",
  description: "Comment Motion traite vos données, dans sa version actuelle.",
  // A draft: it should not be found by search engines before it has been reviewed.
  robots: { index: false },
};

// Describes the code as it is. Update it with every change to storage, Gmail access or hosting.
export default function PrivacyPage() {
  return (
    <article className="marketing-container max-w-3xl py-16 md:py-24">
      <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-900">
        Version provisoire, rédigée pour décrire le fonctionnement actuel de
        Motion. Elle doit encore être relue avant le lancement public et ne
        constitue pas encore une politique définitive.
      </p>
      <h1 className="text-ink mt-10 text-4xl font-medium tracking-[-0.03em] md:text-5xl">
        Confidentialité
      </h1>
      <p className="text-ink-muted mt-4 text-lg leading-relaxed">
        Motion est conçu pour suivre votre recherche d’emploi, pas votre vie
        privée. Voici ce que fait la version actuelle, sans exception.
      </p>

      <Part title="Vos candidatures restent sur votre appareil">
        <p>
          Les candidatures que vous ajoutez sont enregistrées dans le stockage
          local de votre navigateur. Motion n’a pas encore de comptes ni de
          serveur de données : elles ne sont envoyées nulle part. Les effacer
          revient à effacer les données de ce site dans votre navigateur. Le
          mode démo n’enregistre rien.
        </p>
      </Part>

      <Part title="La connexion à Gmail est facultative">
        <p>
          Vous pouvez utiliser Motion sans jamais connecter Gmail. Si vous
          lancez un import, la connexion passe par la fenêtre de Google, et
          Motion demande la permission <em>gmail.readonly</em> :
        </p>
        <ul>
          <li>
            elle permet de lire vos emails, mais pas d’en envoyer, d’en modifier
            ou d’en supprimer ;
          </li>
          <li>
            elle couvre toute votre boîte de réception. Motion n’y recherche que
            les messages qui contiennent des mots liés au recrutement, sur la
            période que vous choisissez, hors messages envoyés et brouillons ;
          </li>
          <li>
            ces messages sont analysés dans votre navigateur. Leur contenu n’est
            ni enregistré, ni journalisé, ni envoyé à un autre service ;
          </li>
          <li>
            vous relisez les résultats, et seules les candidatures que vous
            validez sont ajoutées, avec leur entreprise, leur poste, leur étape
            et leur date ;
          </li>
          <li>
            Google remet à Motion un jeton d’accès valable environ une heure.
            Il reste dans la mémoire de l’onglet, n’est jamais enregistré et
            disparaît quand vous fermez la page. Motion ne reçoit pas de jeton
            de rafraîchissement : il ne lit votre boîte que lorsque vous
            lancez un import ;
          </li>
          <li>
            l’autorisation que vous accordez à Motion, elle, reste active
            dans votre compte Google jusqu’à ce que vous la retiriez. Vous
            pouvez la retirer à tout moment dans les paramètres de votre
            compte Google, à la rubrique des applications tierces.
          </li>
        </ul>
      </Part>

      <Part title="La liste d’attente de Motion Pro" id="liste-attente">
        <p>
          Si vous rejoignez la liste d’attente, Motion enregistre votre adresse
          email, la date de votre inscription et le bouton utilisé (tarifs ou
          suivi automatique). Rien d’autre : ni nom, ni adresse IP, ni suivi.
        </p>
        <ul>
          <li>
            finalité : vous prévenir du lancement de Motion Pro, et rien
            d’autre. L’adresse n’est ni vendue, ni partagée, ni utilisée pour
            de la publicité ;
          </li>
          <li>
            stockage : une base de données PostgreSQL hébergée par Neon ;
          </li>
          <li>
            conservation : jusqu’à votre désinscription, ou au plus tard la
            suppression de la liste après le lancement de Motion Pro ;
          </li>
          <li>
            suppression : après l’inscription, Motion affiche un lien de
            désinscription personnel. Il vous demande une confirmation, puis
            supprime définitivement votre adresse. Aucun email n’est envoyé
            pour l’instant : conservez ce lien.
          </li>
        </ul>
      </Part>

      <Part title="Hébergement et mesure d’audience">
        <p>
          Le site est hébergé par Vercel. Comme tout hébergeur, Vercel traite
          des données techniques de connexion, comme l’adresse IP, pour
          acheminer les pages. Motion n’utilise aucun outil de mesure d’audience
          ni aucune publicité.
        </p>
      </Part>

      <Part title="Ce qui changera avec le suivi automatique">
        <p>
          Le suivi automatique, en préparation, fonctionnera différemment. Cette
          page sera mise à jour, et vous en serez informé, avant qu’il ne soit
          proposé.
        </p>
      </Part>
    </article>
  );
}

function Part({
  title,
  id,
  children,
}: {
  title: string;
  id?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="border-line mt-12 scroll-mt-24 border-t pt-10">
      <h2 className="text-ink text-2xl font-medium tracking-tight">{title}</h2>
      <div className="text-ink-muted mt-4 space-y-4 leading-relaxed [&_li]:pl-1 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
        {children}
      </div>
    </section>
  );
}
