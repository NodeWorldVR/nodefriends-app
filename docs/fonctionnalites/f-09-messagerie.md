# F-09 — Messagerie

- **Lot indicatif :** MVP : conversations Messenger partagées
- **État :** Raccordé par API et WebSocket ; recette Playwright locale avec service simulé. Le test entre services réels reste à effectuer.
- **Source de vérité :** [SPEC-09 · Messagerie](../specs/spec-09-messagerie.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Retrouver une conversation et écrire un message.

## Acteurs et contexte

- Membre connecté et autorisé à accéder à la conversation.

## Périmètre fonctionnel et niveau de validation

- **EF-09.1** — Sur PC, liste des conversations avec recherche et aperçu, puis conversation sélectionnée avec historique et champ « Écrire un message… ».
- **EF-09.2** — Séparer le texte en cours de rédaction des messages envoyés. Respecter les restrictions de messagerie définies en Confidentialité.

> **Arbitrage produit validé.** NodeFriends affiche les mêmes conversations et utilise les mêmes règles et le même stockage de messages que Messenger. Réutiliser REST et WebSocket existants ; aucune deuxième base de messages.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-09.01](../taches/t-09-01-afficher-et-filtrer-les-conversations-et-leurs-apercus.md) | Afficher et filtrer les conversations et leurs aperçus | Cadrage et réalisation |
| [T-09.02](../taches/t-09-02-ouvrir-le-bon-historique-dans-la-conversation-selectionnee.md) | Ouvrir le bon historique dans la conversation sélectionnée | Réalisation / intégration |
| [T-09.03](../taches/t-09-03-integrer-la-saisie-et-le-retour-denvoi.md) | Intégrer la saisie et le retour d’envoi | Recette / consolidation |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- [F-21 · Blocage et masquage](f-21-blocage-et-masquage.md)
- [F-27 · Messagerie, droits et envoi](f-27-messagerie-droits-et-envoi.md)

**Décisions liées :** Voir les points ouverts de la spécification ; aucune décision technique n’est déduite.

- Recetter en staging le partage des conversations et la cohérence du blocage entre applications. Maquette mobile détaillée, états de livraison, pièces jointes et appels à cadrer.

## Validation de la fonctionnalité

- [ ] **CA-09.1** — La colonne de droite montre uniquement la conversation sélectionnée.
- [ ] **CA-09.2** — Un compte non autorisé n’a pas accès à l’historique. Une tentative échouée n’apparaît pas comme envoyée.

**Recette des arbitrages validés (complément de cette vue) :**

- [ ] Un message envoyé dans une conversation autorisée apparaît dans la même conversation sur Messenger et NodeFriends en staging ; aucun deuxième historique n’est créé.

## Maquettes et références

- [Messagerie PC](../maquettes/NodeFriends-messagerie-pc-menu-pleine-hauteur.webp)
- [ADR-017](../adrs/adr-017-messagerie-partagee-et-blocage.md)
