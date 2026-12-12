# T-38.02 — Définir le suivi des actions de modération sensibles

- **Fonctionnalité :** [F-38 · Rôles, exploitation et suivi des actions sensibles](../fonctionnalites/f-38-roles-et-exploitation.md)
- **Type :** Cadrage fonctionnel
- **Lot indicatif :** Socle de confiance avant ouverture
- **État :** Réalisé et vérifié en SSR local, avec PostgreSQL jetable et des preuves synthétiques
- **Références :** [SPEC-38 · Rôles, exploitation et suivi des actions sensibles](../specs/spec-38-roles-et-exploitation.md) · [Sommaire des tâches](README.md)

## Objectif

Définir le suivi des actions de modération sensibles.

## Périmètre et travail

- **EF-38.2** — **Confirmé.** Le journal global est réservé aux admins NodeWorld VR et aux modérateurs NodeFriends ; le seul rôle de responsable de groupe ne donne pas accès. Il garde un an à compter de l’action les décisions appliquées, transferts, levées de suspension et résultats des recours. Les pièces déjà jointes et encore lisibles au moment de l’action sont archivées sous forme chiffrée, séparément du dossier. Les deux rôles de plateforme peuvent les ouvrir. Aucun historique Messenger entier ni média non joint n’est collecté. La purge du dossier courant n’efface pas immédiatement l’archive, qui a sa propre échéance.
- **EF-38.3** — **Proposition MVP.** Prévoir un responsable identifiable pour les signalements et un moyen de corriger une erreur de décision après revue, sans supposer un volume d’équipe ni une astreinte.

## Dépendances et décisions

- [F-26 · Groupes, adhésion et rôles](../fonctionnalites/f-26-groupes-adhesion-et-roles.md)
- [F-30 · Modération et recours](../fonctionnalites/f-30-moderation-et-recours.md)
- [A-08 · Qui modère, avec quels pouvoirs et quel recours ?](./t-00-08-faire-valider-a-08-qui-modere-avec-quels-pouvoirs-et-quel-recours.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-38.3** — Quand une décision sensible échoue, alors elle ne figure pas comme appliquée (proposition).
- [x] **CA-38.4** — Quand un membre ordinaire consulte le réseau, alors le suivi interne de la modération n’est pas visible (proposition).

## Livrable attendu

Journal privé en lecture seule. Pas de reconstitution de preuves historiques effacées avant la mise en service. [Recette Playwright](../../tests/e2e-db/reports.spec.ts).
