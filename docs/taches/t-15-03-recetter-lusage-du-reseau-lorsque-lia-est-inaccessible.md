# T-15.03 — Recetter l’usage du réseau lorsque l’IA est inaccessible

- **Fonctionnalité :** [F-15 · Paramètres : Intelligence artificielle locale](../fonctionnalites/f-15-parametres-ia-locale.md)
- **Type :** Recette
- **Lot indicatif :** Après le lancement, quand l’affinage local est prêt dans les trois modes
- **État :** Fil sans dépendance à l’IA vérifié localement
- **Références :** [SPEC-15 · Paramètres : Intelligence artificielle locale](../specs/spec-15-parametres-ia-locale.md) · [Sommaire des tâches](README.md)

## Objectif

Recetter l’usage du réseau lorsque l’IA est inaccessible.

## Périmètre et travail

- **EF-15.1** — IA locale uniquement via l’API Prompt de Chrome, sans traitement de secours dans le cloud. Le reste de NodeFriends reste utilisable sans modèle.
- **EF-15.3** — Sur navigateur/appareil indisponible, montrer une explication et désactiver le téléchargement. Aucun badge « Compatible » ou « Non compatible ».

- Décision appliquée : Recetter le fil chronologique au lancement sans réglage ni téléchargement IA ; l’affinage local ne devient jamais une précondition de navigation.

## Dépendances et décisions

- [ADR-016](../adrs/adr-016-fil-et-recommandations.md)

- [T-15.01 · Afficher le réglage IA locale et les conditions près du bouton](./t-15-01-afficher-le-reglage-ia-locale-et-les-conditions-pres-du-bouton.md)
- [T-15.02 · Reproduire les vues compatible et indisponible sans badge](./t-15-02-reproduire-les-vues-compatible-et-indisponible-sans-badge.md)
- [F-41 · IA locale : disponibilité, choix et indisponibilité](../fonctionnalites/f-41-ia-locale-cycle-et-garde-fous.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-15.2** — Aucun badge de compatibilité, aucun fallback IA distant, aucun téléchargement sans action du membre.

- [x] **Recette de l’arbitrage** — Sans compatibilité, Classique, Galerie et Shorts restent accessibles sans appel cloud ; aucun quatrième mode n’apparaît.

**Périmètre de la preuve.** Playwright vérifie les quatre rubriques de paramètres et les trois modes du Fil avec une Prompt API simulée : aucun réglage, badge ni téléchargement, et aucune invocation. Le lancement ne dépend pas de l’IA.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
