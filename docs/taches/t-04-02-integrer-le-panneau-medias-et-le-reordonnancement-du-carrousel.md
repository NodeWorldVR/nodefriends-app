# T-04.02 — Intégrer le panneau Médias et le réordonnancement du carrousel

- **Fonctionnalité :** [F-04 · Créer une publication](../fonctionnalites/f-04-creation-publication.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** Socle bêta
- **État :** Panneau Médias, limites photo et ordre du carrousel vérifiés en local.
- **Références :** [SPEC-04 · Créer une publication](../specs/spec-04-creation-publication.md) · [Sommaire des tâches](README.md)

## Objectif

Intégrer le panneau Médias et le réordonnancement du carrousel.

## Périmètre et travail

- [Interface et vérification · EF-04.2 · CA-04.2](../specs/spec-04-creation-publication.md#interface-et-vérification)

- **EF-04.2** — Sous « Médias », proposer Photo, Musique, Vidéo et Short. La maquette validée montre un carrousel photo : ajouter, retirer et réorganiser les éléments. Photos, musique et vidéos classiques sont mélangeables ; les Shorts restent à part. Les médias importés figurent dans la bibliothèque du propriétaire, sans apparition dans les bibliothèques d’autres comptes.

## Dépendances et décisions

- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-22 · Brouillons et cycle de publication](../fonctionnalites/f-22-brouillons-et-cycle-publication.md)
- [F-23 · Médias et accessibilité](../fonctionnalites/f-23-medias-et-accessibilite.md)
- [A-05 · Quel périmètre média pour le premier lancement ?](./t-00-05-faire-valider-a-05-quel-perimetre-media-pour-le-premier-lancement.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-04.2** — Le post reprend la visibilité choisie et l’ordre des photos présenté avant publication.

- [x] **Recette de l’arbitrage** — Vérifier l’ajout de 10 photos JPEG, PNG ou WebP, jusqu’à 10 Mo chacune, et le refus d’une 11e photo ou d’une photo au-delà de 10 Mo. Renvoyer aux [formats et limites média](../adrs/adr-020-medias-du-mvp.md).

La bibliothèque privée reconnaît JPEG, PNG et WebP sur le contenu du fichier. La recette Playwright importe les trois formats, accepte un JPEG de 10 000 000 octets et refuse un JPEG valide dépassant cette limite d’un octet. La bibliothèque peut contenir plus de dix photos : la limite s’applique à une publication. Le compositeur empêche le choix d’une onzième photo et le serveur refuse aussi une soumission de onze photos. Après retrait, nouvel ajout et réordonnancement au clavier, le carrousel présente les dix positions attendues ; la publication garde son audience Public choisie. Le test utilise PostgreSQL et un stockage objet simulé.

La publication avec médias mixtes, le lecteur Shorts et la Galerie sont vérifiés dans leurs propres scénarios ; ce ticket ne change ni les formats ni les règles de lecture.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
