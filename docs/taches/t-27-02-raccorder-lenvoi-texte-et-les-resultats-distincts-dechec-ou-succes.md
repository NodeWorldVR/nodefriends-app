# T-27.02 — Raccorder l’envoi texte et les résultats distincts d’échec ou succès

- **Fonctionnalité :** [F-27 · Messagerie, droits et envoi](../fonctionnalites/f-27-messagerie-droits-et-envoi.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** MVP public proposé
- **État :** À préparer ; effets finaux à confirmer via les arbitrages liés
- **Références :** [SPEC-27 · Messagerie, droits et envoi](../specs/spec-27-messagerie-droits-et-envoi.md) · [Sommaire des tâches](README.md)

## Objectif

Raccorder l’envoi texte et les résultats distincts d’échec ou succès.

## Périmètre et travail

- **EF-27.3** — Proposition MVP.** Seuls les participants autorisés peuvent consulter l’échange. Avant un nouvel envoi, appliquer les règles de contact actuelles et le blocage.
- **EF-27.4** — Proposition MVP.** Ne pas envoyer un texte vide. Distinguer « en cours », « envoyé » et « échec ». Un statut « envoyé » n’est pas une preuve de lecture par le destinataire.
- **EF-27.5** — Proposition MVP.** En cas d’échec, conserver le texte et permettre de réessayer sans duplication du même message ; si le contact est interdit, informer sans révéler un réglage privé.

## Dépendances et décisions

- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [F-21 · Blocage et masquage](../fonctionnalites/f-21-blocage-et-masquage.md)
- [A-06 · Qui peut écrire à qui ?](./t-00-06-faire-valider-a-06-qui-peut-ecrire-a-qui.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-27.2** — Étant donné un compte tiers, quand il tente d’ouvrir l’échange, alors aucun contenu ni participant ne lui est révélé.
- [ ] **CA-27.3** — Étant donné qu’un destinataire modifie ses droits pendant la rédaction, quand l’expéditeur tente d’envoyer, alors l’envoi interdit n’est pas livré et le texte reste disponible.
- [ ] **CA-27.4** — Étant donné un texte vide ou seulement composé d’espaces, quand la personne tente d’envoyer, alors aucun message n’est ajouté.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
