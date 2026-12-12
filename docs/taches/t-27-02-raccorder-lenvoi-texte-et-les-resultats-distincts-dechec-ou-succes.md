# T-27.02 — Raccorder l’envoi texte et les résultats distincts d’échec ou succès

- **Fonctionnalité :** [F-27 · Messagerie, droits et envoi](../fonctionnalites/f-27-messagerie-droits-et-envoi.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** MVP public proposé
- **État :** Recette locale sur API REST et WebSocket Messenger simulés ; intégration réelle non recettée
- **Références :** [SPEC-27 · Messagerie, droits et envoi](../specs/spec-27-messagerie-droits-et-envoi.md) · [Sommaire des tâches](README.md)

## Objectif

Raccorder l’envoi texte et les résultats distincts d’échec ou succès.

## Périmètre et travail

- **EF-27.3** — Proposition MVP.** Seuls les participants autorisés peuvent consulter l’échange. Avant un nouvel envoi, appliquer les règles de contact actuelles et le blocage.
- **EF-27.4** — Proposition MVP.** Ne pas envoyer un texte vide. Distinguer « en cours », « envoyé » et « échec ». Un statut « envoyé » n’est pas une preuve de lecture par le destinataire.
- **EF-27.5 — Confirmé.** Si la confirmation d’envoi est perdue, garder le texte et afficher « Envoi non confirmé ». Actualiser relit l’historique, sans réémettre le message ni garantir qu’un nouvel envoi serait sans doublon. En cas de blocage, garder la saisie dans l’onglet sans la livrer.

- Décision appliquée : Écrire via l’API REST Messenger existante, observer les événements au WebSocket existant et réconcilier via REST. Utiliser le stockage partagé, sans nouvelle base de messages.

## Dépendances et décisions

- [ADR-017](../adrs/adr-017-messagerie-partagee-et-blocage.md)

- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [F-21 · Blocage et masquage](../fonctionnalites/f-21-blocage-et-masquage.md)
- [A-06 · Qui peut écrire à qui ?](./t-00-06-faire-valider-a-06-qui-peut-ecrire-a-qui.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-27.2** — Étant donné un compte tiers, quand il tente d’ouvrir l’échange, alors aucun contenu ni participant ne lui est révélé.
- [x] **CA-27.3** — Étant donné qu’un destinataire modifie ses droits pendant la rédaction, quand l’expéditeur tente d’envoyer, alors l’envoi interdit n’est pas livré et le texte reste disponible.
- [x] **CA-27.4** — Étant donné un texte vide ou seulement composé d’espaces, quand la personne tente d’envoyer, alors aucun message n’est ajouté.

- [ ] **Recette de l’arbitrage** — Envoyer depuis NodeFriends ; dans Messenger, constater un seul message dans la même conversation.

**Recette locale.** Le fil et les intentions sont vérifiés via Playwright et PostgreSQL avec une API Messenger simulée et un WebSocket de test. L’envoi non confirmé conserve le texte et ne déclenche pas de second envoi à l’actualisation. Voir [E2E-12](../qualite/e2e/e2e-12.md). La recette réelle reste ouverte.

**Recette locale.** Le bouton refuse un texte vide ou blanc ; le serveur refuse également une soumission blanche. Le texte valide est conservé si l’échange devient en lecture seule pendant la rédaction.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
