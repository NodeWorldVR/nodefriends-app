import { Link } from "react-router";

export function ContactRules() {
  return <section aria-labelledby="contact-rules-heading">
    <h2 id="contact-rules-heading">Règles de contact</h2>
    <h3>Demandes d’amis</h3>
    <p>Les demandes et les amitiés suivent les règles de NodeWorld VR. Tu peux accepter ou refuser les demandes reçues depuis Amis.</p>
    <Link to="/amis">Voir mes demandes d’amis</Link>
    <h3>Nouveaux messages</h3>
    <p>Tes amis peuvent t’écrire directement. Hors amis, un premier échange passe par une demande Messenger. Une conversation déjà acceptée reste possible après la fin de l’amitié. En cas de blocage, les anciens messages restent lisibles, mais aucun nouveau message ne peut être envoyé.</p>
    <Link to="/messages">Ouvrir la messagerie</Link>
  </section>;
}
