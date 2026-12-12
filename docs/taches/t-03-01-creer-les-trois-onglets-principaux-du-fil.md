# T-03.01 — Créer les trois onglets principaux du fil

- **Fonctionnalité :** [F-03 · Fil d’actualité](../fonctionnalites/f-03-fil-actualite.md)
- **Type :** Cadrage et réalisation
- **Lot indicatif :** Socle bêta
- **État :** Trois modes raccordés et recettés en local sur ordinateur et mobile
- **Références :** [SPEC-03 · Fil d’actualité](../specs/spec-03-fil-actualite.md) · [Sommaire des tâches](README.md)

## Objectif

Créer les trois onglets principaux du fil.

## Périmètre et travail

- **EF-03.1** — Le Fil d’actualité comporte exactement trois onglets au premier niveau : Classique, Galerie et Shorts. Pas de sous-onglets « Fil » ni « Mosaïque ».

## Dépendances et décisions

- [F-02 · Navigation connectée](../fonctionnalites/f-02-navigation.md)
- [F-35 · Composition du fil et cohérence des vues](../fonctionnalites/f-35-composition-du-fil.md)
- [F-36 · Shorts : lecture, éligibilité et retour](../fonctionnalites/f-36-shorts-lecture-et-publication.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-03.1** — Les contenus Classique et Galerie correspondent aux onglets principaux dans les deux formats.
- [x] **CA-03.2** — Aucun sous-onglet recréant les modes ; dans Shorts, la vidéo et la navigation verticale restent l’expérience centrale.

**Recette locale.** Sur ordinateur et mobile, les trois seules entrées sont Classique, Galerie et Shorts. Classique affiche les publications en liste et Galerie affiche une mosaïque. Dans Shorts, un seul article actif est exposé et la commande suivante fait défiler le lecteur vertical ; aucun menu global ni sous-onglet ne reste affiché. Playwright couvre le clavier et la commande tactile dans un navigateur local avec vidéos de recette. Voir T-36 pour le son et les limites.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
