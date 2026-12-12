# T-15.02 — Reproduire les vues compatible et indisponible sans badge

- **Fonctionnalité :** [F-15 · Paramètres : Intelligence artificielle locale](../fonctionnalites/f-15-parametres-ia-locale.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** Après le lancement, quand l’affinage local est prêt dans les trois modes
- **État :** Après lancement ; pas d’interface de compatibilité affichée dans le MVP
- **Références :** [SPEC-15 · Paramètres : Intelligence artificielle locale](../specs/spec-15-parametres-ia-locale.md) · [Sommaire des tâches](README.md)

## Objectif

Reproduire les vues compatible et indisponible sans badge.

## Périmètre et travail

- [Interface et vérification · EF-15.3 · CA-15.1](../specs/spec-15-parametres-ia-locale.md#interface-et-vérification)

- **EF-15.2** — Afficher « Télécharger le modèle » et, immédiatement dessous, l’accordéon « Conditions de compatibilité ». Fermé par défaut si compatible, ouvert par défaut sinon.
- **EF-15.3** — Sur navigateur/appareil indisponible, montrer une explication et désactiver le téléchargement. Aucun badge « Compatible » ou « Non compatible ».

- Décision appliquée : Appliquer les états de la maquette uniquement quand le réglage sera livré ; ne pas préjuger de son affichage au lancement.

## Dépendances et décisions

- [ADR-016](../adrs/adr-016-fil-et-recommandations.md)

- [F-41 · IA locale : disponibilité, choix et indisponibilité](../fonctionnalites/f-41-ia-locale-cycle-et-garde-fous.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-15.1** — En compatible, l’accordéon démarre fermé ; en indisponible, il démarre ouvert et le bouton n’est pas actionnable.
- [ ] **CA-15.2** — Aucun badge de compatibilité, aucun fallback IA distant, aucun téléchargement sans action du membre.

- [ ] **Recette de l’arbitrage** — Sur appareils compatible et incompatible, vérifier l’accordéon respectivement fermé et ouvert, sans badge.

**Périmètre de la preuve.** Les deux vues de compatibilité seront recettées seulement quand le réglage IA locale sera livré. Pas de badge et pas d’interface spéculative au lancement.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
