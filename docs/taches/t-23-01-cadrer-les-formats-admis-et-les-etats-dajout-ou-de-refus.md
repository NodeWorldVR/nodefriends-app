# T-23.01 — Cadrer les formats admis et les états d’ajout ou de refus

- **Fonctionnalité :** [F-23 · Médias et accessibilité](../fonctionnalites/f-23-medias-et-accessibilite.md)
- **Type :** Cadrage fonctionnel
- **Lot indicatif :** Bêta photo ; musique et vidéo au MVP proposé
- **État :** À cadrer ou réaliser selon le périmètre validé ; points ouverts à arbitrer
- **Références :** [SPEC-23 · Médias et accessibilité](../specs/spec-23-medias-et-accessibilite.md) · [Sommaire des tâches](README.md)

## Objectif

Cadrer les formats admis et les états d’ajout ou de refus.

## Périmètre et travail

- **EF-23.1** — Confirmé.** **Médias** regroupe Photo, Musique, Vidéo et Short dans le formulaire ; Photo peut montrer un carrousel ordonné. **Galerie** présente la mosaïque, **Shorts** le lecteur vidéo vertical plein écran.
- **EF-23.2** — Confirmé.** Montrer l’aperçu des éléments sélectionnés et une action de retrait. Sur mobile, une action **Réorganiser les médias** complète les vignettes.
- **EF-23.5** — Proposition MVP.** Offrir une description textuelle pour les images significatives ; nommer les commandes du carrousel et du lecteur, et fournir un contrôle de pause/reprise lisible au clavier et au toucher.

- Décision appliquée : Les quatre formats sont inclus au MVP ; [formats et limites validés](../adrs/adr-020-medias-du-mvp.md). Préparer les jeux de fichiers à partir de ces règles ; ne pas supposer de codecs ou de transcodage.

## Dépendances et décisions

- [ADR-020](../adrs/adr-020-medias-du-mvp.md)

- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-22 · Brouillons et cycle de publication](../fonctionnalites/f-22-brouillons-et-cycle-publication.md)
- [A-05 · Quel périmètre média pour le premier lancement ?](./t-00-05-faire-valider-a-05-quel-perimetre-media-pour-le-premier-lancement.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

- [ADR-014 · Stockage des médias](../adrs/adr-014-stockage-des-medias.md) : fichiers en stockage compatible S3, métadonnées dans PostgreSQL ; format, fournisseur et diffusion restent ouverts.

## Vérification

- [ ] **CA-23.1** — Étant donné un carrousel de trois photos, quand le post s’ouvre depuis la Galerie, alors la première image enregistrée et le compteur sont visibles.
- [ ] **CA-23.2** — Étant donné trois aperçus, quand le deuxième est retiré, alors les deux autres conservent leur ordre.

- [ ] **Recette de l’arbitrage** — Tester chaque format admis, puis un format non admis par famille ; accepter exactement les plafonds et refuser leur dépassement. Vérifier 10 photos par publication puis 11, le poids par photo, les plafonds de poids et de durée séparément, et le ratio 9:16 des Shorts.

## Livrable attendu

Préparer la matrice des cas acceptés et refusés et préciser les états d’ajout ou de refus sans présumer des traitements encore ouverts.
