# ADR-002 · Utiliser la navigation latérale sur PC et la barre du bas sur mobile

- **Statut :** Validé (interface)
- **Date :** 2026-12-07

## Contexte

Les maquettes desktop et mobiles de NodeFriends ont été corrigées et validées séparément. Nicolas a spécifié que la navigation du bas ne doit apparaître que sur mobile.

## Décision

Sur PC, conserver le menu de gauche et prolonger le rail et ses séparateurs jusqu’en bas, sans barre de navigation inférieure. Sur mobile, conserver la navigation inférieure « Fil », « Amis », « Groupes », « Messages », « Profil », sans rail de gauche. Les Shorts ont un mode plein écran. Les paramètres s’ouvrent dans un sous-menu intégré, sans doubler le menu et sans cartes imbriquées.

## Application à l’interface

Conserver les destinations du rail sur le profil PC. Sur mobile, Profil donne accès aux réglages et aux enregistrements. Un changement de vue garde un repère de sélection perceptible sans couleur.

[Maquette de travail](../maquettes/parcours.html#profil)

## Diagramme

```mermaid
flowchart TD
  A["Écran NodeFriends"] --> B{"Mode Shorts en plein écran"}
  B -->|Oui| C["Lecteur immersif"]
  B -->|Non| D{"Version de l’écran"}
  D -->|PC| E["Rail et séparateurs jusqu’en bas"]
  D -->|Mobile| F["Navigation en bas"]
  E --> G["Profil par avatar · rail stable"]
  F --> H["Profil → Enregistrés et Paramètres"]
```

## Alternatives étudiées

Une barre inférieure sur PC et un deuxième menu pour les paramètres ont été explicitement écartés. Un footer PC a été évoqué pour éliminer le blanc ; le rendu validé prolonge le rail et les séparateurs à la place.

## Conséquences et validation

Comparer le rendu aux maquettes PC du fil, des groupes, des amis et de la messagerie et aux maquettes mobiles du fil et des publications. Sur une page PC courte, le rail et les séparateurs atteignent le bas sans retirer de place pour une barre inférieure.

## Points ouverts

Aucun seuil d’adaptation ni mode d’implémentation ne sont validés.

## Références

- [Spécification : Navigation connectée](../specs/spec-02-navigation.md)
