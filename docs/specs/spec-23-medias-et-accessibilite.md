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

- **EF-23.7 — Confirmé.** Les formats et limites applicables à l’ajout au MVP sont les suivants. Les plafonds sont inclusifs et les contraintes se cumulent.

| Média | Formats admis | Limites au MVP |
| --- | --- | --- |
| Photo | JPEG, PNG, WebP | Jusqu’à 10 photos par publication ; 10 Mo par photo |
| Musique | MP3, M4A | 10 min et 50 Mo par fichier |
| Vidéo classique | MP4 | 5 min et 250 Mo par fichier |
| Short | MP4 | 90 s et 150 Mo par fichier ; format vertical 9:16 |

- **EF-23.8 — Confirmé.** Les photos, la musique et les vidéos classiques peuvent cohabiter dans une publication ; un Short reste séparé.
- **EF-23.9 — Confirmé.** Un média importé rejoint la bibliothèque privée de son propriétaire. Un autre membre et un visiteur ne peuvent ni la lister ni lire un fichier par son lien de bibliothèque. L’affichage dans une publication suit ses droits propres.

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
- [ ] **CA-23.6** — Étant donné le compositeur du MVP, quand l’auteur ouvre « Médias », alors les quatre familles sont disponibles ; les règles d’admission correspondent aux formats et limites validés.

- [ ] **CA-23.7 (EF-23.7)** — Tester chaque format admis, puis un format non admis par famille ; accepter exactement les plafonds et refuser leur dépassement. Vérifier 10 photos par publication puis 11, le poids par photo, les plafonds de poids et de durée séparément, et le ratio 9:16 des Shorts.

- **CA-23.8 —** Une publication mixte accepte des médias classiques ordonnés ; un Short ne se mélange pas au même post.
- **CA-23.9 —** Après import, l’auteur connecté retrouve le média. Un invité et un deuxième membre n’obtiennent ni l’élément dans la liste ni ses octets en recopiant le lien privé.

- **CA-23.10 —** Enregistrer puis reprendre un brouillon avec photo, audio et vidéo ; une fois publié, chaque alternative est accessible depuis le bon média. Un raccourci direct de sous-titres n’ouvre pas un média devenu privé ou masqué.

## Alternatives validées pour le MVP

Texte alternatif par photo, transcription audio et import WebVTT pour les vidéos et Shorts, tous facultatifs, avec rappel avant publication. Au plus cinq langues distinctes par vidéo, une piste par langue. Le lecteur laisse le public activer les sous-titres et choisir la langue. Les alternatives appartiennent à la publication, sans modifier l’original. [ADR-024](../adrs/adr-024-alternatives-des-medias.md) et [E2E-27](../qualite/e2e/e2e-27.md).

## Points à valider

Codecs, transcodage, limites cumulées des publications mixtes, traitement des fichiers incompatibles en dehors des décisions déjà validées. La génération automatique d’alternatives reste hors du MVP.


## Références
Maquettes validées « Créer une publication », « Galerie », « Shorts » et « Détail d’une publication » ; [cycle de publication](spec-22-brouillons-et-cycle-publication.md).
- [ADR-020 — Médias du MVP](../adrs/adr-020-medias-du-mvp.md)
