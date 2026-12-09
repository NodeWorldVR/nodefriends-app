# T-03.02 — Afficher la liste Classique et la mosaïque Galerie distinctement

- **Fonctionnalité :** [F-03 · Fil d’actualité](../fonctionnalites/f-03-fil-actualite.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** Bêta puis MVP proposé
- **État :** Classique texte et photos raccordé ; mosaïque média et sources de groupe à poursuivre
- **Références :** [SPEC-03 · Fil d’actualité](../specs/spec-03-fil-actualite.md) · [Sommaire des tâches](README.md)

## Objectif

Afficher la liste Classique et la mosaïque Galerie distinctement.

## Périmètre et travail

- **EF-03.2** — Classique : flux vertical de publications, avec le texte, les médias et les interactions du post. Le compositeur utilise le libellé générique « Médias ».
- **EF-03.3** — Galerie : mosaïque de médias, pas une deuxième liste de posts. Une tuile peut représenter une photo, une vidéo ou une musique ; son ouverture mène au détail de la publication.

## Dépendances et décisions

- [F-02 · Navigation connectée](../fonctionnalites/f-02-navigation.md)
- [F-35 · Composition du fil et cohérence des vues](../fonctionnalites/f-35-composition-du-fil.md)
- [F-36 · Shorts : lecture, éligibilité et retour](../fonctionnalites/f-36-shorts-lecture-et-publication.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-03.1** — Les contenus Classique et Galerie correspondent aux onglets principaux dans les deux formats.

**Recette locale.** Les publications de soi et des amis confirmés sont rendues en liste, du plus récent au plus ancien. Un post Public hors réseau reste accessible par lien, mais pas dans la liste. Une relation retirée cesse d’alimenter le fil. Les publications photo présentent le carrousel dans l’ordre choisi ; les publications texte seules n’affichent pas de zone média. La vue Galerie ne répète pas la liste Classique, mais n’affiche pas encore de mosaïque.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
