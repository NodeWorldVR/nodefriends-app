# T-10.03 — Relier Modifier le profil et Paramètres sans mélanger leurs rôles

- **Fonctionnalité :** [F-10 · Profil personnel](../fonctionnalites/f-10-profil.md)
- **Type :** Recette / consolidation
- **Lot indicatif :** Socle bêta
- **État :** À faire, dans le périmètre et le lot retenus
- **Références :** [SPEC-10 · Profil personnel](../specs/spec-10-profil.md) · [Sommaire des tâches](README.md)

## Objectif

Relier Modifier le profil et Paramètres sans mélanger leurs rôles.

## Périmètre et travail

- **EF-10.2** — Le profil distingue Publications, Médias et À propos ; l’entrée « Modifier le profil » est distincte des Paramètres.

## Dépendances et décisions

- [F-02 · Navigation connectée](../fonctionnalites/f-02-navigation.md)
- [F-18 · Profils publics et profils d’autres membres](../fonctionnalites/f-18-profils-publics.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-10.2** — Les contenus masqués par les réglages de visibilité ne sont pas exposés à un tiers.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
