# SPEC-13 — Paramètres : Notifications

**Statut :** Référence des maquettes validées. Les compléments de comportement sont détaillés et qualifiés dans les fiches liées ; les critères ne sont pas des tests exécutés.

## Objectif

Choisir les alertes et leurs canaux.

## Acteurs et préconditions

- Membre connecté.

## Exigences fonctionnelles

- **EF-13.1** — La maquette montre des réglages distincts dans NodeFriends : messages privés, demandes d’amis, commentaires et mentions, activité des groupes.
- **EF-13.2** — Les notifications du navigateur et le récapitulatif e-mail sont présentés séparément. Le navigateur doit autoriser son propre canal.

**MVP raccordé :** seules les alertes internes sont actives. Les catégories sont Amis, Commentaires, Groupes, Modération et Messenger. La désactivation s’applique aux nouvelles alertes sans effacer l’historique. Les mentions, les notifications navigateur et les e-mails ne sont pas inclus dans ce lot.

## Parcours principaux

1. Le membre ajuste les alertes dans NodeFriends ; s’il le souhaite, il choisit « Autoriser » pour le canal navigateur.

## États et cas limites

- Distinguer permission non demandée, accordée, refusée ou non disponible. Une permission refusée ne doit pas empêcher de consulter le réseau.

## Critères d’acceptation

- [ ] **CA-13.1** — Le réglage navigateur ne prétend pas être actif tant que le navigateur ne l’a pas autorisé.
- [ ] **CA-13.2** — Le choix du récapitulatif n’est pas présenté comme un réglage des alertes dans l’app.

## Points à valider

- Valeurs initiales, fréquences e-mail, événements exacts et conception de la liste d’alertes derrière la cloche.

## Références

- [Sommaire des spécifications](README.md)
- [Paramètres Notifications](../maquettes/NodeFriends-parametres-notifications.webp)
- [Complément : SPEC-28 — Centre et préférences de notifications](spec-28-notifications-centre-et-preferences.md)
- [Complément : SPEC-40 — Découverte sociale et mentions](spec-40-decouverte-sociale-et-mentions.md)
