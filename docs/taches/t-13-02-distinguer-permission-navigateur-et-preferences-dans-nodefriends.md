# T-13.02 — Distinguer permission navigateur et préférences dans NodeFriends

- **Fonctionnalité :** [F-13 · Paramètres : Notifications](../fonctionnalites/f-13-parametres-notifications.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** MVP public proposé puis extensions
- **État :** À faire, dans le périmètre et le lot retenus
- **Références :** [SPEC-13 · Paramètres : Notifications](../specs/spec-13-parametres-notifications.md) · [Sommaire des tâches](README.md)

## Objectif

Distinguer permission navigateur et préférences dans NodeFriends.

## Périmètre et travail

- **EF-13.2** — Les notifications du navigateur et le récapitulatif e-mail sont présentés séparément. Le navigateur doit autoriser son propre canal.

## Dépendances et décisions

- [F-28 · Centre et préférences de notifications](../fonctionnalites/f-28-notifications-centre-et-preferences.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-13.1** — Le réglage navigateur ne prétend pas être actif tant que le navigateur ne l’a pas autorisé.
- [ ] **CA-13.2** — Le choix du récapitulatif n’est pas présenté comme un réglage des alertes dans l’app.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
