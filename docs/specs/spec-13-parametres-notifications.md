# SPEC-13 — Paramètres : Notifications

**Statut :** Référence des maquettes validées. Les compléments de comportement sont détaillés et qualifiés dans les fiches liées ; les critères ne sont pas des tests exécutés.

## Objectif

Choisir les alertes et leurs canaux.

## Acteurs et préconditions

- Membre connecté.

## Exigences fonctionnelles

- **EF-13.1** — Au MVP, six catégories internes sont réglables par compte : Amis, Abonnements, Commentaires et mentions, Groupes, Modération et Messenger. La désactivation ne concerne que les futures alertes.
- **EF-13.2** — Hors MVP : les canaux navigateur et e-mail des maquettes ne sont pas proposés au lancement. Si le canal navigateur est retenu plus tard, il nécessitera sa propre permission.

**MVP raccordé :** seules les alertes internes sont actives. Les catégories sont Amis, Abonnements, Commentaires et mentions, Groupes, Modération et Messenger. La désactivation s’applique aux nouvelles alertes sans effacer l’historique. Messenger reçoit ses alertes en direct, sans rattrapage ni changement de l’état de lecture dans Messenger. Le navigateur et l’e-mail ne sont pas proposés.

## Interface et vérification

Si le canal navigateur est retenu après le MVP, distinguer « Autoriser », « Autorisé » et « Bloqué par le navigateur ». Dans ce dernier cas, expliquer comment revoir la permission. Annoncer la sauvegarde des préférences ou restaurer leur valeur en cas d’erreur.

**Contrôle complémentaire · EF-13.2 · CA-13.1** — Si ce canal est livré après le MVP, refuser la permission navigateur puis changer une alerte interne au clavier. Simuler un échec et vérifier le retour à la valeur précédente.

[Maquette de travail](../maquettes/parcours.html#notifications) · [T-13.02](../taches/t-13-02-distinguer-permission-navigateur-et-preferences-dans-nodefriends.md) · [CT-13.1](../qualite/cas-de-test/ct-13-parametres-notifications.md#ct-13-1) · [E2E-17](../qualite/e2e/e2e-17.md)

## Parcours principaux

1. Le membre ajuste une catégorie dans les paramètres. Les autres catégories et les autres comptes ne changent pas.
2. Le membre consulte ses alertes dans la cloche. Aucune permission de notification navigateur n’est demandée.

## États et cas limites

- La préférence s’applique au compte. Aucun réglage d’alerte externe ne prend l’apparence d’une alerte interne.
- Si un canal navigateur est approuvé plus tard, il devra distinguer permission non demandée, accordée, refusée ou non disponible, sans bloquer la consultation du réseau.

## Critères d’acceptation

- **CA-13.1 — Hors MVP.** Ne pas afficher un canal navigateur comme actif sans permission lorsqu’il sera proposé.
- **CA-13.2 — Vérifié localement.** Aucun choix de récapitulatif e-mail ne figure parmi les préférences d’alertes internes. Voir [T-13.01](../taches/t-13-01-presenter-les-categories-dalertes-internes.md).

## Points à valider

- Toute ouverture d’un canal externe, avec ses permissions et, pour l’e-mail, sa fréquence. Aucune activation ni date n’est décidée.

## Références

- [Sommaire des spécifications](README.md)
- [Paramètres Notifications](../maquettes/NodeFriends-parametres-notifications.webp)
- [Complément : SPEC-28 — Centre et préférences de notifications](spec-28-notifications-centre-et-preferences.md)
- [Complément : SPEC-40 — Découverte sociale et mentions](spec-40-decouverte-sociale-et-mentions.md)
