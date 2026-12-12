# T-13.02 — Distinguer permission navigateur et préférences dans NodeFriends

- **Fonctionnalité :** [F-13 · Paramètres : Notifications](../fonctionnalites/f-13-parametres-notifications.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** Hors lancement, extension non planifiée
- **État :** Notifications navigateur non retenues pour le lancement ; aucune demande de permission
- **Références :** [SPEC-13 · Paramètres : Notifications](../specs/spec-13-parametres-notifications.md) · [Sommaire des tâches](README.md)

## Objectif

Distinguer permission navigateur et préférences dans NodeFriends.

## Périmètre et travail

- [Interface et vérification · EF-13.2 · CA-13.1](../specs/spec-13-parametres-notifications.md#interface-et-vérification)

- **EF-13.2** — Hors MVP : les canaux navigateur et e-mail des maquettes ne sont pas proposés au lancement. Si le canal navigateur est retenu plus tard, il nécessitera sa propre permission.

## Dépendances et décisions

- [F-28 · Centre et préférences de notifications](../fonctionnalites/f-28-notifications-centre-et-preferences.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

Au MVP, les préférences concernent uniquement les alertes dans NodeFriends. Les canaux externes sont indiqués comme non proposés, sans formulaire, planification ni permission. Leur activation nécessiterait une décision distincte.

## Vérification

- [ ] **CA-13.1** — Le réglage navigateur ne prétend pas être actif tant que le navigateur ne l’a pas autorisé.
- [ ] **CA-13.2** — Le choix du récapitulatif n’est pas présenté comme un réglage des alertes dans l’app.

Les critères relatifs à un canal actif sont hors recette MVP. La recette T-13.01 vérifie la séparation des canaux et l’absence de réglage externe.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
