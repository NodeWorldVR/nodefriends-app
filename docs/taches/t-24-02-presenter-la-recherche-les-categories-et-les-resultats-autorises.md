# T-24.02 — Présenter la recherche, les catégories et les résultats autorisés

- **Fonctionnalité :** [F-24 · Recherche et découverte](../fonctionnalites/f-24-recherche-et-decouverte.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** MVP · membres connectés
- **État :** Implémenté et vérifié en local ; pas de staging
- **Références :** [SPEC-24 · Recherche et découverte](../specs/spec-24-recherche-et-decouverte.md) · [Sommaire des tâches](README.md)

## Objectif

Présenter la recherche, les catégories et les résultats autorisés.

## Périmètre et travail

- **EF-24.2** — Confirmé.** Les maquettes distinguent recherche de personnes, recherche dans ses amis, recherche de groupe et recherche de conversation.
- **EF-24.3** — Confirmé pour le MVP.** La recherche globale distingue les résultats par type. Chaque résultat ouvre l’écran correspondant s’il reste accessible ; les recherches locales restent bornées à leur liste d’origine.

## Dépendances et décisions

- [F-18 · Profils publics et profils d’autres membres](../fonctionnalites/f-18-profils-publics.md)
- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-26 · Groupes, adhésion et rôles](../fonctionnalites/f-26-groupes-adhesion-et-roles.md)
- [A-01 · Peut-on lire une publication « Public » sans être connecté ?](./t-00-01-faire-valider-a-01-peut-on-lire-une-publication-public-sans-etre-connecte.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-24.1** — Étant donné un résultat accessible de chaque type, quand une recherche globale correspond, alors chaque type est identifiable dans les résultats.
- [x] **CA-24.2** — Étant donné une personne homonyme mais non amie, quand on cherche dans **Mes amis**, alors elle n’apparaît pas dans la liste.
- [x] **CA-24.3** — Étant donné un post hors audience, quand la requête contient son texte exact, alors aucun titre, extrait ou compte ne trahit son existence.

## Vérification locale

[Vitest](../../tests/search.unit.test.ts) · [Playwright sur PostgreSQL jetable, NodeWorld simulé](../../tests/e2e-db/search.spec.ts) · [E2E-25](../qualite/e2e/e2e-25.md).

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
