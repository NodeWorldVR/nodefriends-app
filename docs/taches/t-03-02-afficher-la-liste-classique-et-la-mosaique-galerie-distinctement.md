# T-03.02 — Afficher la liste Classique et la mosaïque Galerie distinctement

- **Fonctionnalité :** [F-03 · Fil d’actualité](../fonctionnalites/f-03-fil-actualite.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** Bêta puis MVP proposé
- **État :** Terminé en local pour Classique et Galerie ; sources de groupe suivies séparément
- **Références :** [SPEC-03 · Fil d’actualité](../specs/spec-03-fil-actualite.md) · [Sommaire des tâches](README.md)

## Objectif

Afficher la liste Classique et la mosaïque Galerie distinctement.

## Périmètre et travail

- [Interface et vérification · EF-03.2 · CA-03.1](../specs/spec-03-fil-actualite.md#interface-et-vérification)

- **EF-03.2** — Classique : flux vertical de publications, avec le texte, les médias et les interactions du post. Le compositeur utilise le libellé générique « Médias ».
- **EF-03.3** — Galerie : mosaïque de médias, pas une deuxième liste de posts. Une seule tuile par publication contenant un média admissible ; elle représente son premier média et ouvre son détail. Les posts texte seuls et les Shorts ne figurent pas dans la mosaïque.

## Dépendances et décisions

- [F-02 · Navigation connectée](../fonctionnalites/f-02-navigation.md)
- [F-35 · Composition du fil et cohérence des vues](../fonctionnalites/f-35-composition-du-fil.md)
- [F-36 · Shorts : lecture, éligibilité et retour](../fonctionnalites/f-36-shorts-lecture-et-publication.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-03.1** — Les contenus Classique et Galerie correspondent aux onglets principaux dans les deux formats.

**Recette locale.** Les publications de soi et des amis confirmés sont rendues en liste, du plus récent au plus ancien. Un post Public hors réseau reste accessible par lien, mais pas dans la liste. Une relation retirée cesse d’alimenter le fil. Les publications photo présentent le carrousel dans l’ordre choisi ; les publications texte seules n’affichent pas de zone média. La Galerie s’affiche en quatre colonnes sur PC et trois sur mobile. Playwright vérifie un carrousel photo, un post mixte commençant par une piste audio et une vidéo classique, l’absence du texte seul et des Shorts, l’aller-retour vers le détail et le retrait des tuiles après la perte d’une amitié. Voir [CT-35](../qualite/cas-de-test/ct-35-composition-du-fil.md) et [E2E-06](../qualite/e2e/e2e-06.md). Les groupes et le lecteur Shorts ne font pas partie de cette recette locale.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
