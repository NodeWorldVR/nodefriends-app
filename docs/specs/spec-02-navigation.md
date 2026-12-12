# SPEC-02 — Navigation connectée

**Statut :** Référence des maquettes validées. Les compléments de comportement sont détaillés et qualifiés dans les fiches liées ; les critères ne sont pas des tests exécutés.

## Objectif

Conserver les repères principaux d’une page à l’autre.

## Acteurs et préconditions

- Membre connecté.

## Exigences fonctionnelles

- **EF-02.1** — Sur PC, le menu principal est à gauche. Le menu et ses séparateurs descendent jusqu’en bas, même si le contenu est court. Pas de navigation globale ni de bande réservée en bas.
- **EF-02.2** — Sur mobile, une seule barre principale en bas : Fil, Amis, Groupes, Messages et Profil. Le lecteur Shorts plein écran fait exception.
- **EF-02.3** — Dans les paramètres, les rubriques se déplient sous « Paramètres » ; aucun deuxième menu et aucun petit trait horizontal à gauche de chaque rubrique.

## Interface et vérification

Conserver Paramètres et Enregistrés dans le rail PC, y compris depuis le profil accessible par l’avatar nommé. Sur mobile, les rendre accessibles depuis Profil sans sixième destination. Marquer la sélection par le texte ou la forme et dans la sémantique.

**Contrôle complémentaire · EF-02.2 · CA-02.2** — Enregistrer un post puis le retrouver via Profil sur mobile. Sur PC, ouvrir le profil puis les paramètres sans substitution de destination ni double menu.

[Maquette de travail](../maquettes/parcours.html#profil) · [T-02.02](../taches/t-02-02-integrer-les-entrees-et-leur-selection-contextuelle.md) · [CT-02.2](../qualite/cas-de-test/ct-02-navigation.md#ct-02-2) · [E2E-17](../qualite/e2e/e2e-17.md)

## Parcours principaux

1. Le membre sélectionne une destination. L’entrée active reste identifiable, y compris dans le détail d’une publication et dans une rubrique de paramètres.
2. Le membre quitte le plein écran Shorts pour revenir au fil.

## États et cas limites

- Les maquettes PC et mobiles n’ont pas les mêmes emplacements de navigation. Les écrans sans maquette mobile ne constituent pas une validation pixel à pixel de leur version mobile.
- Les entrées Recherche et Enregistrés sont visibles dans le design ; leurs écrans et parcours détaillés ne sont pas encore validés.

## Critères d’acceptation

- [ ] **CA-02.1** — Aucun menu principal en bas sur PC, y compris avec une page courte.
- [ ] **CA-02.2** — Sur mobile, une seule barre de navigation principale ; aucun rail PC.

## Points à valider

- Écrans Recherche et Enregistrés, et destinations secondaires sur mobile.

## Références

- [Sommaire des spécifications](README.md)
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
- [Décision associée](../adrs/adr-002-navigation-responsive.md)
- [Complément : SPEC-32 — Accessibilité et états transversaux](spec-32-accessibilite-et-etats-transversaux.md)
- [Complément : SPEC-39 — Liens directs, états d’accès et navigation](spec-39-liens-et-perte-acces.md)
