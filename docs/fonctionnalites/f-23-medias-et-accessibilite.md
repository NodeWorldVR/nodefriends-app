# F-23 — Médias et accessibilité

- **Lot indicatif :** Quatre familles au MVP, avec formats et limites validés
- **État :** Non commencé dans le projet documentaire ; décisions non confirmées à traiter séparément.
- **Source de vérité :** [SPEC-23 · Médias et accessibilité](../specs/spec-23-medias-et-accessibilite.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Permettre d’ajouter, vérifier, réorganiser et consulter les médias sous une terminologie cohérente, sans réserver les commandes à un geste précis.

## Acteurs et contexte

Auteur connecté dans le formulaire ; lecteur autorisé à voir la publication ; personne utilisant un clavier, un lecteur d’écran ou des commandes tactiles.

## Périmètre fonctionnel et niveau de validation

- **EF-23.1** — **Confirmé.** Photo, Musique, Vidéo classique et Short sont disponibles au MVP. Médias les regroupe dans le formulaire ; Photo peut montrer un carrousel ordonné.
- **EF-23.2** — Confirmé.** Montrer l’aperçu des éléments sélectionnés et une action de retrait. Sur mobile, une action **Réorganiser les médias** complète les vignettes.
- **EF-23.3** — Proposition MVP.** Si un élément échoue ou est refusé, indiquer l’élément concerné et une correction possible sans perdre les médias valides ou le texte.
- **EF-23.4** — Proposition MVP.** Permettre le retrait et la réorganisation au clavier sans glisser-déposer ; annoncer la position de chaque vignette et le résultat d’un déplacement.
- **EF-23.5** — Proposition MVP.** Offrir une description textuelle pour les images significatives ; nommer les commandes du carrousel et du lecteur, et fournir un contrôle de pause/reprise lisible au clavier et au toucher.
- **EF-23.6** — Après MVP.** Étudier la création et l’édition de sous-titres ou transcriptions automatiques séparément, sans promettre de service distant.

> **Arbitrage produit validé.** Les quatre formats de partage sont au MVP : photo, musique, vidéo classique, Short. Jusqu’à 10 photos de 10 Mo chacune (JPEG/PNG/WebP), musique 10 min / 50 Mo (MP3/M4A), vidéo classique 5 min / 250 Mo (MP4), Short 90 s / 150 Mo (MP4 vertical 9:16).

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-23.01](../taches/t-23-01-cadrer-les-formats-admis-et-les-etats-dajout-ou-de-refus.md) | Cadrer les formats admis et les états d’ajout ou de refus | Cadrage fonctionnel |
| [T-23.02](../taches/t-23-02-rendre-les-medias-lisibles-avec-les-alternatives-prevues.md) | Rendre les médias lisibles avec les alternatives prévues | Réalisation / intégration |
| [T-23.03](../taches/t-23-03-couvrir-la-reorganisation-accessible-et-le-media-devenu-indisponible.md) | Couvrir la réorganisation accessible et le média devenu indisponible | Recette / consolidation |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- [F-20 · Droits et audiences des contenus](f-20-droits-et-audiences.md)
- [F-22 · Brouillons et cycle de publication](f-22-brouillons-et-cycle-publication.md)

**Décisions liées :** [A-05](../taches/t-00-05-faire-valider-a-05-quel-perimetre-media-pour-le-premier-lancement.md)

- Codecs, transcodage, combinaisons de médias, traitement des fichiers incompatibles, sous-titres importés et description d’image restent ouverts.

## Validation de la fonctionnalité

- [ ] **CA-23.1** — Étant donné un carrousel de trois photos, quand le post s’ouvre depuis la Galerie, alors la première image enregistrée et le compteur sont visibles.
- [ ] **CA-23.2** — Étant donné trois aperçus, quand le deuxième est retiré, alors les deux autres conservent leur ordre.
- [ ] **CA-23.3** — Étant donné un média refusé et un média valide, quand l’auteur corrige, alors seul l’élément refusé est à remplacer ou retirer.
- [ ] **CA-23.4** — Étant donné la navigation au clavier, quand l’auteur déplace la dernière vignette en tête, alors l’ordre visible et annoncé correspondent.
- [ ] **CA-23.5** — Étant donné un lecteur d’écran, quand un lecteur ou un carrousel reçoit le focus, alors la fonction des commandes et, pour le carrousel, la position sont compréhensibles.

**Recette des arbitrages validés (complément de cette vue) :**

- [ ] Tester chaque format admis, puis un format non admis par famille ; accepter exactement les plafonds et refuser leur dépassement. Vérifier 10 photos par publication puis 11, le poids par photo, les plafonds de poids et de durée séparément, et le ratio 9:16 des Shorts.

## Maquettes et références

- [Index des 22 maquettes](../maquettes/README.md)
- [ADR-020](../adrs/adr-020-medias-du-mvp.md)
