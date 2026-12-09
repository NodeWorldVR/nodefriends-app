# T-03.01 — Créer les trois onglets principaux du fil

- **Fonctionnalité :** [F-03 · Fil d’actualité](../fonctionnalites/f-03-fil-actualite.md)
- **Type :** Cadrage et réalisation
- **Lot indicatif :** Bêta puis MVP proposé
- **État :** Trois modes raccordés sur PC et mobile ; lecture vidéo Shorts à poursuivre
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

- [ ] **CA-03.1** — Les contenus Classique et Galerie correspondent aux onglets principaux dans les deux formats.
- [ ] **CA-03.2** — Aucun sous-onglet recréant les modes ; dans Shorts, la vidéo et la navigation verticale restent l’expérience centrale.

**Recette locale.** Les trois entrées sont présentes sur PC et mobile et aucune navigation globale n’est rendue dans l’écran Shorts. Cet écran affiche actuellement l’état indisponible ; pas de lecteur ni de défilement vidéo. Ne pas considérer CA-03.1 et CA-03.2 clos pour la Galerie et Shorts.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
