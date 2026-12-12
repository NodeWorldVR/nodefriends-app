# ADR-003 · Séparer Classique, Galerie et Shorts dans le fil

- **Statut :** Validé (interface)
- **Date :** 2026-12-07

## Contexte

Les trois modes sont le contenu du « Fil d’actualité », pas trois destinations du menu principal. Nicolas a demandé de retirer les anciens sous-onglets « Fil » et « Mosaïque ».

## Décision

Afficher trois entrées principales : « Classique » pour le fil de publications, « Galerie » pour la mosaïque, « Shorts » pour les vidéos verticales en plein écran, avec défilement vertical. Dans la maquette approuvée, ouvrir une tuile de la Galerie mène à la page de détail du post, qui affiche son média, sa légende, ses réactions et ses commentaires. Sur PC, les commentaires sont à droite ; sur mobile, ils sont sous le média.

Arbitrage du 9 décembre : la Galerie affiche une tuile par publication, avec le premier média dans l’ordre de publication. Les posts sans média et les Shorts n’y figurent pas.

Le lecteur Shorts occupe la fenêtre. Fermer ramène à l’onglet et à la position d’origine, ou à Classique depuis un lien direct. Par défaut, NodeFriends tente de lire vidéo et son. Un réglage de compte désactive leur démarrage automatique. Si le navigateur bloque le démarrage avec le son, la vidéo démarre en muet et une notification explique le refus.

## Application à l’interface

Rendre la création accessible au même endroit dans les deux vues ordinaires. Restaurer la position et le focus au retour de Galerie. Permettre de piloter Shorts sans geste et de quitter le lecteur.

[Maquette de travail](../maquettes/parcours.html#fil)

## Diagramme

```mermaid
flowchart TD
  A["Fil d’actualité"] --> B["Classique : liste"]
  A --> C["Galerie : une tuile par publication · premier média"]
  A --> D["Shorts : vidéos verticales"]
  C --> E["Détail d’une publication"]
  D --> F{"Lecture automatique activée"}
  F -->|Non| G["Lecture manuelle"]
  F -->|Oui| H["Tenter le démarrage avec son"]
  H -->|Refus du navigateur| I["Démarrer en muet et expliquer le refus"]
  D --> J["Quitter : restaurer le fil d’origine ou ouvrir Classique"]
  B --> P["Créer une publication"]
  C --> P
  E -->|Retour si origine Galerie| C
  D --> S["Pause, précédent, suivant et sortie"]
```

## Alternatives étudiées

Un niveau supplémentaire d’onglets « Fil » et « Mosaïque » a été rejeté. Une Galerie qui reprendrait la liste du mode Classique ne correspond pas au visuel validé.

## Conséquences et validation

Comparer les trois modes sur PC et mobile. Vérifier l’absence de sous-onglets, l’affichage en mosaïque dans Galerie et le défilement vertical en Shorts. L’ouverture d’une tuile doit retrouver le post correspondant dans une page dédiée.

## Points ouverts

Le classement personnalisé et la reprise après interruption ne sont pas décidés.

## Références

- [Spécification : Fil d’actualité](../specs/spec-03-fil-actualite.md)
