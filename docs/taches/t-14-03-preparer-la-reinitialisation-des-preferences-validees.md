# T-14.03 — Préparer la réinitialisation des préférences validées

- **Fonctionnalité :** [F-14 · Paramètres : Apparence](../fonctionnalites/f-14-parametres-apparence.md)
- **Type :** Recette / consolidation
- **Lot indicatif :** MVP public proposé
- **État :** Raccordé et vérifié en local.
- **Références :** [SPEC-14 · Paramètres : Apparence](../specs/spec-14-parametres-apparence.md) · [Sommaire des tâches](README.md)

## Objectif

Préparer la réinitialisation des préférences validées.

## Périmètre et travail

- **EF-14.2** — Une commande permet de rétablir les réglages par défaut.

## Dépendances et décisions

- [F-02 · Navigation connectée](../fonctionnalites/f-02-navigation.md)
- [F-32 · Accessibilité et états transversaux](../fonctionnalites/f-32-accessibilite-et-etats-transversaux.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-14.1** — Changer la densité ne change pas le mode du Fil d’actualité.
- [x] **CA-14.2** — La préférence de réduction des animations n’empêche pas d’utiliser les contrôles.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.

[Recette E2E-17](../qualite/e2e/e2e-17.md) · [Tests Vitest](../../tests/appearance.unit.test.ts) · [Playwright](../../tests/e2e-db/appearance.spec.ts).
