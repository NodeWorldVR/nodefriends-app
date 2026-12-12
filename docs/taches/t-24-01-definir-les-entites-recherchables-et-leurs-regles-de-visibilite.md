# T-24.01 — Définir les entités recherchables et leurs règles de visibilité

- **Fonctionnalité :** [F-24 · Recherche et découverte](../fonctionnalites/f-24-recherche-et-decouverte.md)
- **Type :** Cadrage fonctionnel
- **Lot indicatif :** MVP · membres connectés
- **État :** Décisions validées pour le MVP
- **Références :** [SPEC-24 · Recherche et découverte](../specs/spec-24-recherche-et-decouverte.md) · [Sommaire des tâches](README.md)

## Objectif

Définir les entités recherchables et leurs règles de visibilité.

## Périmètre et travail

- **EF-24.1** — Confirmé.** L’en-tête PC présente « Rechercher des amis, des groupes, des publications… » ; l’en-tête mobile prévoit un accès par la loupe.
- **EF-24.5** — Confirmé pour le MVP.** Distinguer recherche vide, en cours, sans résultat et échec. Conserver la saisie lors d’une erreur récupérable.
- **EF-24.6** — Après MVP.** Suggestions, tendances et classement personnalisé restent des enrichissements à discuter, non des engagements.

## Dépendances et décisions

- [F-18 · Profils publics et profils d’autres membres](../fonctionnalites/f-18-profils-publics.md)
- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-26 · Groupes, adhésion et rôles](../fonctionnalites/f-26-groupes-adhesion-et-roles.md)
- [A-01 · Peut-on lire une publication « Public » sans être connecté ?](./t-00-01-faire-valider-a-01-peut-on-lire-une-publication-public-sans-etre-connecte.md)
- [A-11 · Quelle audience par défaut et quels champs de profil ?](./t-00-11-faire-valider-a-11-quelle-audience-par-defaut-et-quels-champs-de-profil.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-24.1** — Étant donné un résultat accessible de chaque type, quand une recherche globale correspond, alors chaque type est identifiable dans les résultats.
- [x] **CA-24.5** — Étant donné un échec, quand la recherche cesse de charger, alors la requête reste disponible pour réessayer.

## Vérification locale

[Vitest](../../tests/search.unit.test.ts) · [Playwright sur PostgreSQL jetable, NodeWorld simulé](../../tests/e2e-db/search.spec.ts) · [E2E-25](../qualite/e2e/e2e-25.md).

## Livrable attendu

Obtenir une règle produit écrite avec son périmètre, ou documenter le blocage. Mettre à jour les exigences concernées sans convertir une proposition en décision.
