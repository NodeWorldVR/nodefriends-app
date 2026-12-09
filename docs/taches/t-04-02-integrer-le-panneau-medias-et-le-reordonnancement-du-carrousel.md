# T-04.02 — Intégrer le panneau Médias et le réordonnancement du carrousel

- **Fonctionnalité :** [F-04 · Créer une publication](../fonctionnalites/f-04-creation-publication.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** Socle bêta
- **État :** Périmètre confirmé ; sélection, ordre et aperçu des photos disponibles dans les brouillons ; diffusion des pièces jointes à poursuivre
- **Références :** [SPEC-04 · Créer une publication](../specs/spec-04-creation-publication.md) · [Sommaire des tâches](README.md)

## Objectif

Intégrer le panneau Médias et le réordonnancement du carrousel.

## Périmètre et travail

- **EF-04.2** — Sous « Médias », proposer Photo, Musique, Vidéo et Short. La maquette validée montre un carrousel photo : ajouter, retirer et réorganiser les éléments. Photos, musique et vidéos classiques sont mélangeables ; les Shorts restent à part. Les médias importés figurent dans la bibliothèque du propriétaire, sans apparition dans les bibliothèques d’autres comptes.

## Dépendances et décisions

- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-22 · Brouillons et cycle de publication](../fonctionnalites/f-22-brouillons-et-cycle-publication.md)
- [F-23 · Médias et accessibilité](../fonctionnalites/f-23-medias-et-accessibilite.md)
- [A-05 · Quel périmètre média pour le premier lancement ?](./t-00-05-faire-valider-a-05-quel-perimetre-media-pour-le-premier-lancement.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-04.2** — Le post reprend la visibilité choisie et l’ordre des photos présenté avant publication.

- [ ] **Recette de l’arbitrage** — Vérifier l’ajout de 10 photos JPEG, PNG ou WebP, jusqu’à 10 Mo chacune, et le refus d’une 11e photo ou d’une photo au-delà de 10 Mo. Renvoyer aux [formats et limites média](../adrs/adr-020-medias-du-mvp.md).

La bibliothèque privée accepte d’abord les photos JPEG/PNG/WebP. La route de lecture privée revérifie le propriétaire ; une publication pourra exposer un média via ses propres droits, sans réutiliser le lien de bibliothèque. Le compositeur permet de choisir, retirer et réordonner les photos privées. Le brouillon préserve l’ordre et l’audience. L’affichage du carrousel publié, la musique, la vidéo et Shorts restent à faire ; tant que la diffusion n’est pas raccordée, « Publier » ne retire pas silencieusement les photos.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
