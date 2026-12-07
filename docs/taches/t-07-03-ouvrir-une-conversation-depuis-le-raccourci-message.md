# T-07.03 — Ouvrir une conversation depuis le raccourci Message

- **Fonctionnalité :** [F-07 · Amis](../fonctionnalites/f-07-amis.md)
- **Type :** Recette / consolidation
- **Lot indicatif :** Socle bêta
- **État :** À préparer ; mise en œuvre et recette non réalisées
- **Références :** [SPEC-07 · Amis](../specs/spec-07-amis.md) · [Sommaire des tâches](README.md)

## Objectif

Ouvrir une conversation depuis le raccourci Message.

## Périmètre et travail

- **EF-07.2** — Distinguer la recherche de personnes et la recherche dans la liste de ses amis. Un contact peut présenter un raccourci « Message ».

- Décision appliquée : Ouvrir l’échange partagé existant, non une nouvelle conversation locale qui dupliquerait Messenger.

## Dépendances et décisions

- [ADR-017](../adrs/adr-017-messagerie-partagee-et-blocage.md)

- [F-19 · Relations et invitations entre membres](../fonctionnalites/f-19-relations-et-invitations.md)
- [F-21 · Blocage et masquage](../fonctionnalites/f-21-blocage-et-masquage.md)
- [A-06 · Qui peut écrire à qui ?](./t-00-06-faire-valider-a-06-qui-peut-ecrire-a-qui.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-07.2** — La recherche d’un ami ne montre pas des personnes absentes de la liste des amis.

- [ ] **Recette de l’arbitrage** — Un ami choisi dans NodeFriends ouvre le fil et l’historique déjà vus dans Messenger.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
