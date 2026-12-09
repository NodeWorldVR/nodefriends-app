# T-03.03 — Relier la Galerie au détail et Shorts à son lecteur

- **Fonctionnalité :** [F-03 · Fil d’actualité](../fonctionnalites/f-03-fil-actualite.md)
- **Type :** Recette / consolidation
- **Lot indicatif :** Bêta puis MVP proposé
- **État :** Aller-retour Galerie ↔ détail vérifié en local ; lecteur Shorts à faire
- **Références :** [SPEC-03 · Fil d’actualité](../specs/spec-03-fil-actualite.md) · [Sommaire des tâches](README.md)

## Objectif

Relier la Galerie au détail et Shorts à son lecteur.

## Périmètre et travail

- **EF-03.3** — Galerie : mosaïque de médias, pas une deuxième liste de posts. Une seule tuile par publication, avec son premier média dans l’ordre choisi par l’auteur (photo, vidéo classique ou piste audio). Ouvrir la tuile mène au détail de la publication. Les posts texte seuls n’ont pas de tuile ; les Shorts restent dans leur onglet.
- **EF-03.4** — Shorts : lecteur immersif plein écran avec une vidéo verticale à la fois et parcours vertical entre les vidéos.

## Dépendances et décisions

- [F-02 · Navigation connectée](../fonctionnalites/f-02-navigation.md)
- [F-35 · Composition du fil et cohérence des vues](../fonctionnalites/f-35-composition-du-fil.md)
- [F-36 · Shorts : lecture, éligibilité et retour](../fonctionnalites/f-36-shorts-lecture-et-publication.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-03.2** — Aucun sous-onglet recréant les modes ; dans Shorts, la vidéo et la navigation verticale restent l’expérience centrale.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
