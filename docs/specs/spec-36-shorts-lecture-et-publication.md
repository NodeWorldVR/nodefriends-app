# SPEC-36 — Shorts : lecture, éligibilité et retour

**Statut :** Dossier fonctionnel ; seuls les éléments marqués « Confirmé » sont validés.

## Objectif

Préciser le parcours d’un Short de la composition à la lecture verticale.

## Acteurs et préconditions

Membre connecté ; auteur d’un média ; lecteur autorisé.

## Exigences fonctionnelles

- **EF-36.1** — **Confirmé.** Shorts ouvre une vue plein écran, vidéo verticale, défilement vertical et un seul Short au premier plan. La navigation globale ne reste pas visible dans le lecteur.
- **EF-36.2** — **Confirmé.** « Short » est une famille de publication du MVP, distincte de « Vidéo » dans le compositeur.
- **EF-36.3** — **Proposition MVP.** Prévoir une sortie visible et une commande alternative au geste vertical. Quand le lecteur change de vidéo ou quitte la vue, seul le contenu au premier plan peut jouer.
- **EF-36.4** — **Proposition MVP.** Un fichier non accepté comme Short ne devient pas automatiquement un post vidéo. L’auteur peut ajuster son choix sans confondre échec et réussite.
- **EF-36.5** — **Confirmé.** Admettre un Short MP4 vertical 9:16, de 90 s et 150 Mo maximum.

## Parcours principaux

1. Dans le compositeur, choisir Short, présenter un aperçu et corriger le média si l’écran indique qu’il ne convient pas (proposition).
2. Dans Shorts, faire défiler deux vidéos éligibles, changer de vidéo et revenir au Fil d’actualité.
3. Simuler une vidéo illisible ou un retrait d’audience alors que le lecteur est ouvert.

## États et cas limites

- Un Short en attente, en erreur ou devenu non visible ne doit pas se présenter comme un Short disponible (proposition).
- Si le plein écran du navigateur n’est pas disponible, la manière de garder une vue immersive et de la quitter reste à valider.
- Ne pas décider si les contrôles de commentaire s’ouvrent en superposition ou dans un détail séparé.

## Critères d’acceptation

- [ ] **CA-36.1** — Quand le membre ouvre Shorts, alors le lecteur est immersif et ne contient pas la barre de navigation globale.
- [ ] **CA-36.2** — Quand le membre avance verticalement, alors un seul Short est au premier plan, sans chevauchement audio (proposition pour l’audio).
- [ ] **CA-36.3** — Quand le membre quitte le lecteur, alors il retrouve le Fil d’actualité ; la destination exacte et la position restent à préciser.
- [ ] **CA-36.4** — Étant donné un média refusé, quand l’auteur essaie de le publier comme Short, alors l’écran ne le confirme pas comme publié (proposition).
- [ ] **CA-36.5** — Étant donné une vidéo devenue inaccessible, quand le membre revient dessus dans le lecteur, alors le média n’est plus lisible (proposition).

- [ ] **CA-36.6 (EF-36.5)** — Accepter un MP4 vertical 9:16 aux limites de 90 s et 150 Mo ; tester séparément un dépassement de durée, de poids, un MP4 hors 9:16 et un fichier non MP4.

## Points à valider

- Codecs, transcodage, traitement des fichiers incompatibles, audio, lecture automatique, sous-titres, reprise après interruption et place des interactions.
- Retour à l’onglet précédent ou à une position mémorisée ; geste clavier et alternatives accessibles.


## Références

- [Sommaire des spécifications](README.md)
- [SPEC-03 : fil actualite](spec-03-fil-actualite.md)
- [SPEC-04 : creation publication](spec-04-creation-publication.md)
- [SPEC-23 : medias et accessibilite](spec-23-medias-et-accessibilite.md)
- [SPEC-35 : composition du fil](spec-35-composition-du-fil.md)
- [ADR-020 — Médias du MVP](../adrs/adr-020-medias-du-mvp.md)
