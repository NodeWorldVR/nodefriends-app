# F-02 — Navigation connectée

- **Lot indicatif :** Socle bêta
- **État :** Non commencé dans le projet documentaire ; décisions non confirmées à traiter séparément.
- **Source de vérité :** [SPEC-02 · Navigation connectée](../specs/spec-02-navigation.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Conserver les repères principaux d’une page à l’autre.

## Acteurs et contexte

- Membre connecté.

## Périmètre fonctionnel et niveau de validation

- **EF-02.1** — Sur PC, le menu principal est à gauche. Le menu et ses séparateurs descendent jusqu’en bas, même si le contenu est court. Pas de navigation globale ni de bande réservée en bas.
- **EF-02.2** — Sur mobile, une seule barre principale en bas : Fil, Amis, Groupes, Messages et Profil. Le lecteur Shorts plein écran fait exception.
- **EF-02.3** — Dans les paramètres, les rubriques se déplient sous « Paramètres » ; aucun deuxième menu et aucun petit trait horizontal à gauche de chaque rubrique.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-02.01](../taches/t-02-01-poser-le-rail-pc-et-la-barre-mobile-selon-la-maquette.md) | Poser le rail PC et la barre mobile selon la maquette | Cadrage et réalisation |
| [T-02.02](../taches/t-02-02-integrer-les-entrees-et-leur-selection-contextuelle.md) | Intégrer les entrées et leur sélection contextuelle | Réalisation / intégration |
| [T-02.03](../taches/t-02-03-recetter-les-sous-pages-et-lexception-plein-ecran.md) | Recetter les sous-pages et l’exception plein écran | Recette |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- Aucun.

**Décisions liées :** Voir les points ouverts de la spécification ; aucune décision technique n’est déduite.

- Écrans Recherche et Enregistrés, et destinations secondaires sur mobile.

## Validation de la fonctionnalité

- [ ] **CA-02.1** — Aucun menu principal en bas sur PC, y compris avec une page courte.
- [ ] **CA-02.2** — Sur mobile, une seule barre de navigation principale ; aucun rail PC.

## Maquettes et références

- [Classique PC](../maquettes/NodeFriends-classique-pc-menu-pleine-hauteur.webp)
- [Galerie PC](../maquettes/NodeFriends-galerie-pc-menu-pleine-hauteur.webp)
- [Classique mobile](../maquettes/NodeFriends-fil-actualite-classique-mobile.webp)
- [Galerie mobile](../maquettes/NodeFriends-fil-actualite-galerie-mobile.webp)
- [Shorts PC et mobile](../maquettes/NodeFriends-fil-shorts.webp)
- [Groupes PC](../maquettes/NodeFriends-groupes-pc-menu-pleine-hauteur.webp)
- [Amis PC](../maquettes/NodeFriends-amis-pc-menu-pleine-hauteur.webp)
- [Messagerie PC](../maquettes/NodeFriends-messagerie-pc-menu-pleine-hauteur.webp)
- [Paramètres Compte](../maquettes/NodeFriends-parametres-compte.webp)
- [Détail d’une publication mobile](../maquettes/NodeFriends-detail-publication-mobile.webp)
