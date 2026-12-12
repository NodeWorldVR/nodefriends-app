# F-13 — Paramètres : Notifications

- **Lot indicatif :** MVP public proposé puis extensions
- **État :** Non commencé dans le projet documentaire ; décisions non confirmées à traiter séparément.
- **Source de vérité :** [SPEC-13 · Paramètres : Notifications](../specs/spec-13-parametres-notifications.md) · [Périmètre du MVP](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Choisir les alertes et leurs canaux.

## Acteurs et contexte

- Membre connecté.

## Périmètre fonctionnel et niveau de validation

- **EF-13.1** — Au MVP, six catégories internes sont réglables par compte : Amis, Abonnements, Commentaires et mentions, Groupes, Modération et Messenger. La désactivation ne concerne que les futures alertes.
- **EF-13.2** — Hors MVP : les canaux navigateur et e-mail des maquettes ne sont pas proposés au lancement. Si le canal navigateur est retenu plus tard, il nécessitera sa propre permission.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-13.01](../taches/t-13-01-presenter-les-categories-dalertes-internes.md) | Présenter les catégories d’alertes internes | Cadrage et réalisation |
| [T-13.02](../taches/t-13-02-distinguer-permission-navigateur-et-preferences-dans-nodefriends.md) | Distinguer permission navigateur et préférences dans NodeFriends | Réalisation / intégration |
| [T-13.03](../taches/t-13-03-presenter-le-recapitulatif-e-mail-uniquement-dans-le-lot-retenu.md) | Présenter le récapitulatif e-mail uniquement dans le lot retenu | Recette / consolidation |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- [F-28 · Centre et préférences de notifications](f-28-notifications-centre-et-preferences.md)

**Décisions liées :** Voir les points ouverts de la spécification ; aucune décision technique n’est déduite.

- Valeurs initiales, fréquences e-mail, événements exacts et conception de la liste d’alertes derrière la cloche.

## Validation de la fonctionnalité

- [ ] **CA-13.1** — Le réglage navigateur ne prétend pas être actif tant que le navigateur ne l’a pas autorisé.
- [ ] **CA-13.2** — Le choix du récapitulatif n’est pas présenté comme un réglage des alertes dans l’app.

## Maquettes et références

- [Paramètres Notifications](../maquettes/NodeFriends-parametres-notifications.webp)
