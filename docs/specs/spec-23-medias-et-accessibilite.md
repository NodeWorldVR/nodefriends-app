# SPEC-23 — Médias et accessibilité

## Objectif
Permettre d’ajouter, vérifier, réorganiser et consulter les médias sous une terminologie cohérente, sans réserver les commandes à un geste précis.

## Acteurs et préconditions
Auteur connecté dans le formulaire ; lecteur autorisé à voir la publication ; personne utilisant un clavier, un lecteur d’écran ou des commandes tactiles.

## Exigences fonctionnelles
- **EF-23.1 — Confirmé.** Photo, Musique, Vidéo classique et Short sont au MVP sous **Médias**. Photo peut montrer un carrousel ordonné. **Galerie** présente la mosaïque, **Shorts** le lecteur vidéo vertical plein écran.
- **EF-23.2 — Confirmé.** Montrer l’aperçu des éléments sélectionnés et une action de retrait. Sur mobile, une action **Réorganiser les médias** complète les vignettes.
- **EF-23.3 — Proposition MVP.** Si un élément échoue ou est refusé, indiquer l’élément concerné et une correction possible sans perdre les médias valides ou le texte.
- **EF-23.4 — Proposition MVP.** Permettre le retrait et la réorganisation au clavier sans glisser-déposer ; annoncer la position de chaque vignette et le résultat d’un déplacement.
- **EF-23.5 — Proposition MVP.** Offrir une description textuelle pour les images significatives ; nommer les commandes du carrousel et du lecteur, et fournir un contrôle de pause/reprise lisible au clavier et au toucher.
- **EF-23.6 — Après MVP.** Étudier la création et l’édition de sous-titres ou transcriptions automatiques séparément, sans promettre de service distant.

## Parcours principaux
1. Sélectionner le format, ajouter les fichiers, vérifier les vignettes.
2. Retirer un fichier ou déplacer une vignette ; vérifier le nouvel ordre avant publication.
3. En lecture, ouvrir le média et utiliser les commandes du format ; quitter le lecteur pour retrouver son contexte.

## États et cas limites
| État | Réponse observable proposée |
| --- | --- |
| Aucun média | La publication de texte reste possible |
| Média en préparation | État indiqué ; aucun média incomplet n’est montré comme prêt |
| Un fichier refusé sur plusieurs | Erreur ciblée ; les autres restent disponibles |
| Dernière image retirée | Retour à l’état sans pièce jointe |
| Lecture interrompue | Message indiquant l’échec ; possibilité de revenir au post |

## Critères d’acceptation
- **CA-23.1 (EF-23.1)** Étant donné un carrousel de trois photos, quand le post s’ouvre depuis la Galerie, alors la première image enregistrée et le compteur sont visibles.
- **CA-23.2 (EF-23.2)** Étant donné trois aperçus, quand le deuxième est retiré, alors les deux autres conservent leur ordre.
- **CA-23.3 (EF-23.3)** Étant donné un média refusé et un média valide, quand l’auteur corrige, alors seul l’élément refusé est à remplacer ou retirer.
- **CA-23.4 (EF-23.4)** Étant donné la navigation au clavier, quand l’auteur déplace la dernière vignette en tête, alors l’ordre visible et annoncé correspondent.
- **CA-23.5 (EF-23.5)** Étant donné un lecteur d’écran, quand un lecteur ou un carrousel reçoit le focus, alors la fonction des commandes et, pour le carrousel, la position sont compréhensibles.
- [ ] **CA-23.6** — Étant donné le compositeur du MVP, quand l’auteur ouvre « Médias », alors les quatre familles sont disponibles ; les fichiers de recette seront fixés une fois leurs formats et limites validés.

## Points à valider

**Bloqué par arbitrage :** conteneurs, codecs, extensions, tailles, durées, nombre de fichiers, combinaison de formats, critères détaillés d’éligibilité Shorts, sous-titres déjà existants et libellé de la description d’image. Aucun plafond chiffré n’a été adopté.


## Références
Maquettes validées « Créer une publication », « Galerie », « Shorts » et « Détail d’une publication » ; [cycle de publication](spec-22-brouillons-et-cycle-publication.md).
- [ADR-020 — Médias du MVP](../adrs/adr-020-medias-du-mvp.md)
