# T-13.01 — Présenter les catégories d’alertes internes

- **Fonctionnalité :** [F-13 · Paramètres : Notifications](../fonctionnalites/f-13-parametres-notifications.md)
- **Type :** Cadrage et réalisation
- **Lot indicatif :** Socle bêta
- **État :** Catégories et préférences par compte vérifiées localement
- **Références :** [SPEC-13 · Paramètres : Notifications](../specs/spec-13-parametres-notifications.md) · [Sommaire des tâches](README.md)

## Objectif

Présenter les catégories d’alertes internes.

## Périmètre et travail

- **EF-13.1** — Au MVP, six catégories internes sont réglables par compte : Amis, Abonnements, Commentaires et mentions, Groupes, Modération et Messenger. La désactivation ne concerne que les futures alertes.

## Dépendances et décisions

- [F-28 · Centre et préférences de notifications](../fonctionnalites/f-28-notifications-centre-et-preferences.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-13.2** — Le choix du récapitulatif n’est pas présenté comme un réglage des alertes dans l’app.

Sur les paramètres, seuls Amis, Abonnements, Commentaires et mentions, Groupes, Modération et Messenger sont réglables. La recette désactive Groupes, vérifie la persistance au rechargement et l’indépendance de Messenger et d’un autre compte. La page indique séparément que les e-mails et le canal du navigateur ne sont pas proposés. La réception réelle de Messenger reste hors de la recette locale.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
