# T-14.02 — Intégrer taille du texte, densité et réduction des animations

- **Fonctionnalité :** [F-14 · Paramètres : Apparence](../fonctionnalites/f-14-parametres-apparence.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** MVP public proposé
- **État :** Raccordé et vérifié en local.
- **Références :** [SPEC-14 · Paramètres : Apparence](../specs/spec-14-parametres-apparence.md) · [Sommaire des tâches](README.md)

## Objectif

Intégrer taille du texte, densité et réduction des animations.

## Périmètre et travail

- [Interface et vérification · EF-14.1 · CA-14.2](../specs/spec-14-parametres-apparence.md#interface-et-vérification)

- **EF-14.1** — La maquette montre trois thèmes : Clair, Sombre et Système ; la taille du texte, la densité du fil et la réduction des animations sont distinctes.

## Dépendances et décisions

- [F-02 · Navigation connectée](../fonctionnalites/f-02-navigation.md)
- [F-32 · Accessibilité et états transversaux](../fonctionnalites/f-32-accessibilite-et-etats-transversaux.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-14.1** — Changer la densité ne change pas le mode du Fil d’actualité.
- [x] **CA-14.2** — La préférence de réduction des animations n’empêche pas d’utiliser les contrôles.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.

[Recette E2E-17](../qualite/e2e/e2e-17.md) · [Tests Vitest](../../tests/appearance.unit.test.ts) · [Playwright](../../tests/e2e-db/appearance.spec.ts).
