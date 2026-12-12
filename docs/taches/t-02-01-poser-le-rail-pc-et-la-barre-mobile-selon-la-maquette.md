# T-02.01 — Poser le rail PC et la barre mobile selon la maquette

- **Fonctionnalité :** [F-02 · Navigation connectée](../fonctionnalites/f-02-navigation.md)
- **Type :** Cadrage et réalisation
- **Lot indicatif :** Socle bêta
- **État :** Réalisé et testé sur le fil et Amis
- **Références :** [SPEC-02 · Navigation connectée](../specs/spec-02-navigation.md) · [Sommaire des tâches](README.md)

## Objectif

Poser le rail PC et la barre mobile selon la maquette.

## Périmètre et travail

- **EF-02.1** — Sur PC, le menu principal est à gauche. Le menu et ses séparateurs descendent jusqu’en bas, même si le contenu est court. Pas de navigation globale ni de bande réservée en bas.

## Dépendances et décisions

- Aucun.

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-02.1** — Aucun menu principal en bas sur PC, y compris avec une page courte.
- [x] **CA-02.2** — Sur mobile, une seule barre de navigation principale ; aucun rail PC.

Sur les routes membres actuellement raccordées, Playwright vérifie une seule navigation visible : rail sur PC jusqu’au bas de l’écran, barre seule sur mobile. Les destinations qui ne sont pas encore livrées restent non interactives. Le raccordement des autres destinations et l’exception Shorts restent dans T-02.02/T-02.03.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
