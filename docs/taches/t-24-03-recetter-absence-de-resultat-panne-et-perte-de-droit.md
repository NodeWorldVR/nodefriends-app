# T-24.03 — Recetter absence de résultat, panne et perte de droit

- **Fonctionnalité :** [F-24 · Recherche et découverte](../fonctionnalites/f-24-recherche-et-decouverte.md)
- **Type :** Recette
- **Lot indicatif :** MVP · membres connectés
- **État :** Implémenté et vérifié en local ; pas de staging
- **Références :** [SPEC-24 · Recherche et découverte](../specs/spec-24-recherche-et-decouverte.md) · [Sommaire des tâches](README.md)

## Objectif

Recetter absence de résultat, panne et perte de droit.

## Périmètre et travail

- **EF-24.3** — Confirmé pour le MVP.** La recherche globale distingue les résultats par type. Chaque résultat ouvre l’écran correspondant s’il reste accessible ; les recherches locales restent bornées à leur liste d’origine.
- **EF-24.4** — Confirmé pour le MVP.** Exclure les objets non accessibles et leurs extraits, y compris si un réglage change pendant la recherche. Les messages privés ne figurent pas dans la recherche globale.

## Dépendances et décisions

- [T-24.01 · Définir les entités recherchables et leurs règles de visibilité](./t-24-01-definir-les-entites-recherchables-et-leurs-regles-de-visibilite.md)
- [T-24.02 · Présenter la recherche, les catégories et les résultats autorisés](./t-24-02-presenter-la-recherche-les-categories-et-les-resultats-autorises.md)
- [F-18 · Profils publics et profils d’autres membres](../fonctionnalites/f-18-profils-publics.md)
- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-26 · Groupes, adhésion et rôles](../fonctionnalites/f-26-groupes-adhesion-et-roles.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-24.3** — Étant donné un post hors audience, quand la requête contient son texte exact, alors aucun titre, extrait ou compte ne trahit son existence.
- [x] **CA-24.4** — Étant donné un résultat dont l’accès vient d’être retiré, quand on l’ouvre, alors son contenu n’est pas affiché.
- [x] **CA-24.5** — Étant donné un échec, quand la recherche cesse de charger, alors la requête reste disponible pour réessayer.

## Vérification locale

[Vitest](../../tests/search.unit.test.ts) · [Playwright sur PostgreSQL jetable, NodeWorld simulé](../../tests/e2e-db/search.spec.ts) · [E2E-25](../qualite/e2e/e2e-25.md).

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
