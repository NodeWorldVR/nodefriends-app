# SPEC-03 — Fil d’actualité

**Statut :** Référence des maquettes validées. Les compléments de comportement sont détaillés et qualifiés dans les fiches liées ; les critères ne sont pas des tests exécutés.

## Objectif

Permettre de consulter les mêmes espaces sociaux sous trois modes principaux distincts.

## Acteurs et préconditions

- Membre connecté.

## Exigences fonctionnelles

- **EF-03.1** — Le Fil d’actualité comporte exactement trois onglets au premier niveau : Classique, Galerie et Shorts. Pas de sous-onglets « Fil » ni « Mosaïque ».
- **EF-03.2** — Classique : flux vertical de publications, avec le texte, les médias et les interactions du post. Le compositeur utilise le libellé générique « Médias ».
- **EF-03.3** — Galerie : mosaïque de médias, pas une deuxième liste de posts. Une seule tuile par publication, avec son premier média dans l’ordre choisi par l’auteur (photo, vidéo classique ou piste audio). Ouvrir la tuile mène au détail de la publication. Les posts texte seuls n’ont pas de tuile ; les Shorts restent dans leur onglet.
- **EF-03.4** — Shorts : lecteur immersif plein écran avec une vidéo verticale à la fois et parcours vertical entre les vidéos.
- **EF-03.5** — **Confirmé.** Au MVP, les trois modes partagent les mêmes sources autorisées : propres posts, amis, comptes dont l’abonnement est accepté et groupes rejoints, du plus récent au plus ancien ; chaque mode applique son éligibilité média. Aucun post Public hors réseau ne s’y ajoute automatiquement.

## Interface et vérification

Placer « Créer une publication » au même endroit dans Classique et Galerie sur les deux formats. Afficher date relative et audience dans Classique. Nommer les tuiles par auteur et type, protéger les pictogrammes sur fond contrasté et respecter l’ordre chronologique au clavier.

**Contrôle complémentaire · EF-03.2 · CA-03.1** — Depuis chaque mode ordinaire, ouvrir le compositeur. Revenir d’un détail à la position et au focus de la tuile d’origine si elle existe encore, sinon à la liste sans aperçu périmé.

[Maquette de travail](../maquettes/parcours.html#fil) · [T-03.02](../taches/t-03-02-afficher-la-liste-classique-et-la-mosaique-galerie-distinctement.md) · [CT-03.1](../qualite/cas-de-test/ct-03-fil-actualite.md#ct-03-1) · [E2E-06](../qualite/e2e/e2e-06.md)

## Parcours principaux

1. Le membre passe de Classique à Galerie et ouvre une tuile ; le détail propose de revenir à la Galerie.
2. Le membre ouvre Shorts, passe à une autre vidéo verticalement, puis quitte cette vue.

## États et cas limites

- Écrans à couvrir avant sortie : chargement, fil vide, média indisponible, fin des résultats. Les textes exacts restent à concevoir.
- Mobile : la barre du bas est présente dans les deux modes ordinaires, masquée dans Shorts plein écran.

## Critères d’acceptation

- [ ] **CA-03.1** — Les contenus Classique et Galerie correspondent aux onglets principaux dans les deux formats.
- [ ] **CA-03.2** — Aucun sous-onglet recréant les modes ; dans Shorts, la vidéo et la navigation verticale restent l’expérience centrale.

## Points à valider

- Chargement, reprise du défilement, gestes et commandes détaillées du lecteur.
- Après le MVP : données suffisantes et modalités de la mise en avant, voir la SPEC-35.


## Références

- [Sommaire des spécifications](README.md)
- [Classique PC](../maquettes/NodeFriends-classique-pc-menu-pleine-hauteur.webp)
- [Galerie PC](../maquettes/NodeFriends-galerie-pc-menu-pleine-hauteur.webp)
- [Classique mobile](../maquettes/NodeFriends-fil-actualite-classique-mobile.webp)
- [Galerie mobile](../maquettes/NodeFriends-fil-actualite-galerie-mobile.webp)
- [Shorts PC et mobile](../maquettes/NodeFriends-fil-shorts.webp)
- [Détail d’une publication PC](../maquettes/NodeFriends-detail-publication-pc.webp)
- [Détail d’une publication mobile](../maquettes/NodeFriends-detail-publication-mobile.webp)
- [Décision associée](../adrs/adr-003-modes-fil.md)
- [Complément : SPEC-35 — Composition du fil et cohérence des vues](spec-35-composition-du-fil.md)
- [Complément : SPEC-36 — Shorts : lecture, éligibilité et retour](spec-36-shorts-lecture-et-publication.md)
- [ADR-016 — Fil et recommandations](../adrs/adr-016-fil-et-recommandations.md)
