# T-39.02 — Préserver le retour Galerie sans créer un faux contexte d’entrée

- **Fonctionnalité :** [F-39 · Liens directs, états d’accès et navigation](../fonctionnalites/f-39-liens-et-perte-acces.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** Socle bêta ; accès public à arbitrer
- **État :** Vérifié en SSR local, avec PostgreSQL jetable et Chromium
- **Références :** [SPEC-39 · Liens directs, états d’accès et navigation](../specs/spec-39-liens-et-perte-acces.md) · [Sommaire des tâches](README.md)

## Objectif

Préserver le retour Galerie sans créer un faux contexte d’entrée.

## Périmètre et travail

- **EF-39.1** — **Confirmé.** Après avoir ouvert une publication depuis Galerie, « Retour à la Galerie » reste disponible même après actualisation dans le même onglet et avec le même compte. Un lien direct ou partagé ne transporte pas cette provenance.

## Dépendances et décisions

- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-21 · Blocage et masquage](../fonctionnalites/f-21-blocage-et-masquage.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-39.1** — Quand le post est ouvert depuis Galerie, alors l’action de retour y mène.

## Livrable attendu

[Recette Chromium](../../tests/e2e-db/friends.spec.ts) : vrai clic sur la mosaïque, rechargement du détail et retour, ouverture dans un autre onglet et ancien paramètre ignoré. Le lien du détail est canonique.
