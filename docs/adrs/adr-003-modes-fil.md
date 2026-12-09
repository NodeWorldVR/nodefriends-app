# ADR-003 · Séparer Classique, Galerie et Shorts dans le fil

- **Statut :** Validé (interface)
- **Date :** 2026-12-07

## Contexte

Les trois modes sont le contenu du « Fil d’actualité », pas trois destinations du menu principal. Nicolas a demandé de retirer les anciens sous-onglets « Fil » et « Mosaïque ».

## Décision

Afficher trois entrées principales : « Classique » pour le fil de publications, « Galerie » pour la mosaïque, « Shorts » pour les vidéos verticales en plein écran, avec défilement vertical. Dans la maquette approuvée, ouvrir une tuile de la Galerie mène à la page de détail du post, qui affiche son média, sa légende, ses réactions et ses commentaires. Sur PC, les commentaires sont à droite ; sur mobile, ils sont sous le média.

Arbitrage du 9 décembre : la Galerie affiche une tuile par publication, avec le premier média dans l’ordre de publication. Les posts sans média et les Shorts n’y figurent pas.

## Diagramme

```mermaid
flowchart TD
  A["Fil d’actualité"] --> B["Classique : liste"]
  A --> C["Galerie : une tuile par publication · premier média"]
  A --> D["Shorts : vidéos verticales"]
  C --> E["Détail d’une publication"]
```

## Alternatives étudiées

Un niveau supplémentaire d’onglets « Fil » et « Mosaïque » a été rejeté. Une Galerie qui reprendrait la liste du mode Classique ne correspond pas au visuel validé.

## Conséquences et validation

Comparer les trois modes sur PC et mobile. Vérifier l’absence de sous-onglets, l’affichage en mosaïque dans Galerie et le défilement vertical en Shorts. L’ouverture d’une tuile doit retrouver le post correspondant dans une page dédiée.

## Points ouverts

Le classement des publications, la pagination et le mécanisme de plein écran ne sont pas décidés.

## Références

- [Spécification : Fil d’actualité](../specs/spec-03-fil-actualite.md)
