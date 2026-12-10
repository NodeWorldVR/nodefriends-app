# T-27.03 — Recetter le changement de droit et l’absence de doublon après relance

- **Fonctionnalité :** [F-27 · Messagerie, droits et envoi](../fonctionnalites/f-27-messagerie-droits-et-envoi.md)
- **Type :** Recette
- **Lot indicatif :** MVP public proposé
- **État :** Recette locale sur API REST et WebSocket Messenger simulés ; intégration réelle non recettée
- **Références :** [SPEC-27 · Messagerie, droits et envoi](../specs/spec-27-messagerie-droits-et-envoi.md) · [Sommaire des tâches](README.md)

## Objectif

Recetter le changement de droit et l’absence de doublon après relance.

## Périmètre et travail

- **EF-27.3** — Proposition MVP.** Seuls les participants autorisés peuvent consulter l’échange. Avant un nouvel envoi, appliquer les règles de contact actuelles et le blocage.
- **EF-27.4** — Proposition MVP.** Ne pas envoyer un texte vide. Distinguer « en cours », « envoyé » et « échec ». Un statut « envoyé » n’est pas une preuve de lecture par le destinataire.
- **EF-27.5 — Confirmé.** Si la confirmation d’envoi est perdue, garder le texte et afficher « Envoi non confirmé ». Actualiser relit l’historique, sans réémettre le message ni garantir qu’un nouvel envoi serait sans doublon. En cas de blocage, garder la saisie dans l’onglet sans la livrer.

- Décision appliquée : Recetter en staging refus d’envoi par blocage dans les deux sens, historique lisible et réconciliation après interruption. Ne pas promettre un mécanisme de relance non démontré.

## Dépendances et décisions

- [ADR-017](../adrs/adr-017-messagerie-partagee-et-blocage.md)

- [T-27.01 · Définir l’autorisation d’ouvrir et de contacter un destinataire](./t-27-01-definir-lautorisation-douvrir-et-de-contacter-un-destinataire.md)
- [T-27.02 · Raccorder l’envoi texte et les résultats distincts d’échec ou succès](./t-27-02-raccorder-lenvoi-texte-et-les-resultats-distincts-dechec-ou-succes.md)
- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [F-21 · Blocage et masquage](../fonctionnalites/f-21-blocage-et-masquage.md)
- [A-03 · Que doit faire un blocage ?](./t-00-03-faire-valider-a-03-que-doit-faire-un-blocage.md)
- [A-06 · Qui peut écrire à qui ?](./t-00-06-faire-valider-a-06-qui-peut-ecrire-a-qui.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-27.3** — Étant donné qu’un destinataire modifie ses droits pendant la rédaction, quand l’expéditeur tente d’envoyer, alors l’envoi interdit n’est pas livré et le texte reste disponible.
- [x] **CA-27.4** — Étant donné un texte vide ou seulement composé d’espaces, quand la personne tente d’envoyer, alors aucun message n’est ajouté.
- [x] **CA-27.5** — Étant donné un envoi dont le résultat est perdu, quand l’expéditeur utilise la reprise, alors un seul exemplaire est présent après confirmation.

- [ ] **Recette de l’arbitrage** — Vérifier que le blocage intervenu pendant la rédaction empêche l’envoi, et qu’une coupure du WebSocket n’affiche pas un faux succès lors de la reprise.

**Recette locale.** Le fil et les intentions sont vérifiés via Playwright et PostgreSQL avec une API Messenger simulée et un WebSocket de test. L’envoi non confirmé conserve le texte et ne déclenche pas de second envoi à l’actualisation. Voir [E2E-12](../qualite/e2e/e2e-12.md). La recette réelle reste ouverte.

**Recette locale.** Après une confirmation perdue, actualiser retrouve un seul message déjà enregistré et ne le renvoie pas. Le brouillon reste disponible en lecture seule après blocage. Cette preuve ne garantit pas l’idempotence d’un nouvel envoi auprès de Messenger réel.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
