# T-02.02 — Intégrer les entrées et leur sélection contextuelle

- **Fonctionnalité :** [F-02 · Navigation connectée](../fonctionnalites/f-02-navigation.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** Socle bêta
- **État :** Navigation contextuelle vérifiée sur ordinateur et mobile
- **Références :** [SPEC-02 · Navigation connectée](../specs/spec-02-navigation.md) · [Sommaire des tâches](README.md)

## Objectif

Intégrer les entrées et leur sélection contextuelle.

## Périmètre et travail

- [Interface et vérification · EF-02.2 · CA-02.2](../specs/spec-02-navigation.md#interface-et-vérification)

- **EF-02.2** — Sur mobile, une seule barre principale en bas : Fil, Amis, Groupes, Messages et Profil. Le lecteur Shorts plein écran fait exception.
- **EF-02.3** — Dans les paramètres, les rubriques se déplient sous « Paramètres » ; aucun deuxième menu et aucun petit trait horizontal à gauche de chaque rubrique.

## Dépendances et décisions

- Aucun.

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-02.2** — Sur mobile, une seule barre de navigation principale ; aucun rail PC.

Sur les sous-pages, « Paramètres » reste actif comme rubrique et seule la sous-page ouverte est marquée comme page courante. Sur mobile, une seule barre principale reste visible ; le sous-menu Paramètres n’est présent que dans cette rubrique. La recette vérifie Compte → Apparence au clavier puis la sortie vers le fil.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
