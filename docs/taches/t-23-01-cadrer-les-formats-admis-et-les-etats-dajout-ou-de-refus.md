# T-23.01 — Cadrer les formats admis et les états d’ajout ou de refus

- **Fonctionnalité :** [F-23 · Médias et accessibilité](../fonctionnalites/f-23-medias-et-accessibilite.md)
- **Type :** Cadrage fonctionnel
- **Lot indicatif :** Bêta photo ; musique et vidéo au MVP proposé
- **État :** À cadrer ; ne vaut pas autorisation de trancher
- **Références :** [SPEC-23 · Médias et accessibilité](../specs/spec-23-medias-et-accessibilite.md) · [Sommaire des tâches](README.md)

## Objectif

Cadrer les formats admis et les états d’ajout ou de refus.

## Périmètre et travail

- **EF-23.1** — Confirmé.** **Médias** regroupe Photo, Musique, Vidéo et Short dans le formulaire ; Photo peut montrer un carrousel ordonné. **Galerie** présente la mosaïque, **Shorts** le lecteur vidéo vertical plein écran.
- **EF-23.2** — Confirmé.** Montrer l’aperçu des éléments sélectionnés et une action de retrait. Sur mobile, une action **Réorganiser les médias** complète les vignettes.
- **EF-23.5** — Proposition MVP.** Offrir une description textuelle pour les images significatives ; nommer les commandes du carrousel et du lecteur, et fournir un contrôle de pause/reprise lisible au clavier et au toucher.

## Dépendances et décisions

- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-22 · Brouillons et cycle de publication](../fonctionnalites/f-22-brouillons-et-cycle-publication.md)
- [A-05 · Quel périmètre média pour le premier lancement ?](./t-00-05-faire-valider-a-05-quel-perimetre-media-pour-le-premier-lancement.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

- [ADR-014 · Stockage des médias](../adrs/adr-014-stockage-des-medias.md) : fichiers en stockage compatible S3, métadonnées dans PostgreSQL ; format, fournisseur et diffusion restent ouverts.

## Vérification

- [ ] **CA-23.1** — Étant donné un carrousel de trois photos, quand le post s’ouvre depuis la Galerie, alors la première image enregistrée et le compteur sont visibles.
- [ ] **CA-23.2** — Étant donné trois aperçus, quand le deuxième est retiré, alors les deux autres conservent leur ordre.

## Livrable attendu

Obtenir une règle produit écrite avec son périmètre, ou documenter le blocage. Mettre à jour les exigences concernées sans convertir une proposition en décision.
