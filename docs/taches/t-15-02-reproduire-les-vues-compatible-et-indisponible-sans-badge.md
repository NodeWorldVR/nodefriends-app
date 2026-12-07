# T-15.02 — Reproduire les vues compatible et indisponible sans badge

- **Fonctionnalité :** [F-15 · Paramètres : Intelligence artificielle locale](../fonctionnalites/f-15-parametres-ia-locale.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** Lot à arbitrer
- **État :** À faire, dans le périmètre et le lot retenus
- **Références :** [SPEC-15 · Paramètres : Intelligence artificielle locale](../specs/spec-15-parametres-ia-locale.md) · [Sommaire des tâches](README.md)

## Objectif

Reproduire les vues compatible et indisponible sans badge.

## Périmètre et travail

- **EF-15.2** — Afficher « Télécharger le modèle » et, immédiatement dessous, l’accordéon « Conditions de compatibilité ». Fermé par défaut si compatible, ouvert par défaut sinon.
- **EF-15.3** — Sur navigateur/appareil indisponible, montrer une explication et désactiver le téléchargement. Aucun badge « Compatible » ou « Non compatible ».

## Dépendances et décisions

- [F-41 · IA locale : disponibilité, choix et indisponibilité](../fonctionnalites/f-41-ia-locale-cycle-et-garde-fous.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-15.1** — En compatible, l’accordéon démarre fermé ; en indisponible, il démarre ouvert et le bouton n’est pas actionnable.
- [ ] **CA-15.2** — Aucun badge de compatibilité, aucun fallback IA distant, aucun téléchargement sans action du membre.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
