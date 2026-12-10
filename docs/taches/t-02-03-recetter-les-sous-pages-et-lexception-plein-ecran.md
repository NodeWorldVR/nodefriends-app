# T-02.03 — Recetter les sous-pages et l’exception plein écran

- **Fonctionnalité :** [F-02 · Navigation connectée](../fonctionnalites/f-02-navigation.md)
- **Type :** Recette
- **Lot indicatif :** Socle bêta
- **État :** Sous-pages, seuil responsive et exception Shorts vérifiés en local
- **Références :** [SPEC-02 · Navigation connectée](../specs/spec-02-navigation.md) · [Sommaire des tâches](README.md)

## Objectif

Recetter les sous-pages et l’exception plein écran.

## Périmètre et travail

- **EF-02.1** — Sur PC, le menu principal est à gauche. Le menu et ses séparateurs descendent jusqu’en bas, même si le contenu est court. Pas de navigation globale ni de bande réservée en bas.
- **EF-02.2** — Sur mobile, une seule barre principale en bas : Fil, Amis, Groupes, Messages et Profil. Le lecteur Shorts plein écran fait exception.
- **EF-02.3** — Dans les paramètres, les rubriques se déplient sous « Paramètres » ; aucun deuxième menu et aucun petit trait horizontal à gauche de chaque rubrique.

## Dépendances et décisions

- [T-02.01 · Poser le rail PC et la barre mobile selon la maquette](./t-02-01-poser-le-rail-pc-et-la-barre-mobile-selon-la-maquette.md)
- [T-02.02 · Intégrer les entrées et leur sélection contextuelle](./t-02-02-integrer-les-entrees-et-leur-selection-contextuelle.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-02.1** — Aucun menu principal en bas sur PC, y compris avec une page courte.
- [x] **CA-02.2** — Sur mobile, une seule barre de navigation principale ; aucun rail PC.

Sur une page Amis courte, à 701 px, le menu et son séparateur vertical descendent jusqu’au bas de l’écran, sans barre basse. À 700 px, seul le menu bas à cinq liens reste visible. Une sous-page Paramètres conserve ses repères (T-02.02). Depuis Galerie, Shorts retire toute navigation principale ; Échap rétablit Galerie et son menu mobile. La lecture vidéo est couverte par T-36, pas par ce scénario.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
