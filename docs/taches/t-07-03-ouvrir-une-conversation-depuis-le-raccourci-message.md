# T-07.03 — Ouvrir une conversation depuis le raccourci Message

- **Fonctionnalité :** [F-07 · Amis](../fonctionnalites/f-07-amis.md)
- **Type :** Recette / consolidation
- **Lot indicatif :** Socle bêta
- **État :** Raccourci et réutilisation de la conversation testés localement ; recette Messenger réelle en attente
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

- [x] **CA-07.2** — La recherche d’un ami ne montre pas des personnes absentes de la liste des amis.

- [x] **Recette locale de l’arbitrage** — Le raccourci « Message » d’un ami confirmé ouvre, par son identifiant NodeWorld, la conversation préexistante du simulateur de Messenger et affiche les messages déjà échangés. L’ouverture n’ajoute aucun message. Les messages ne sont pas dupliqués dans une conversation locale. L’intégration réelle avec Messenger n’a pas été testée.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
