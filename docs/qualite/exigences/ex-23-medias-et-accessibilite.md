# EX-23 · Médias et accessibilité

[Sommaire](README.md) · [SPEC-23](../../specs/spec-23-medias-et-accessibilite.md) · [Cas de test](../cas-de-test/ct-23-medias-et-accessibilite.md)

## Exigences fonctionnelles

Le registre conserve les identifiants EF existants. La spécification et, le cas échéant, l’arbitrage cité dans celle-ci restent les références.

| ID | Statut repris de la source | Exigence | Cas reliés |
| --- | --- | --- | --- |
| EF-23.1 | Confirmé | Photo, Musique, Vidéo classique et Short sont au MVP sous Médias. Photo peut montrer un carrousel ordonné. Galerie présente la mosaïque, Shorts le lecteur vidéo vertical plein écran. | [CT-23.1](../cas-de-test/ct-23-medias-et-accessibilite.md#ct-23-1), [CT-23.6](../cas-de-test/ct-23-medias-et-accessibilite.md#ct-23-6) |
| EF-23.2 | Confirmé | Montrer l’aperçu des éléments sélectionnés et une action de retrait. Sur mobile, une action Réorganiser les médias complète les vignettes. | [CT-23.2](../cas-de-test/ct-23-medias-et-accessibilite.md#ct-23-2) |
| EF-23.3 | Proposition MVP | Si un élément échoue ou est refusé, indiquer l’élément concerné et une correction possible sans perdre les médias valides ou le texte. | [CT-23.3](../cas-de-test/ct-23-medias-et-accessibilite.md#ct-23-3) |
| EF-23.4 | Proposition MVP | Permettre le retrait et la réorganisation au clavier sans glisser-déposer ; annoncer la position de chaque vignette et le résultat d’un déplacement. | [CT-23.4](../cas-de-test/ct-23-medias-et-accessibilite.md#ct-23-4) |
| EF-23.5 | Proposition MVP | Offrir une description textuelle pour les images significatives ; nommer les commandes du carrousel et du lecteur, et fournir un contrôle de pause/reprise lisible au clavier et au toucher. | [CT-23.5](../cas-de-test/ct-23-medias-et-accessibilite.md#ct-23-5) |
| EF-23.6 | Après MVP / proposition | Étudier la création et l’édition de sous-titres ou transcriptions automatiques séparément, sans promettre de service distant. | Pas de lien CA établi ; voir le registre des écarts et les cas du domaine |
| EF-23.7 | Confirmé | Les formats et limites applicables à l’ajout au MVP sont les suivants. Les plafonds sont inclusifs et les contraintes se cumulent. | [CT-23.6](../cas-de-test/ct-23-medias-et-accessibilite.md#ct-23-6), [CT-23.7](../cas-de-test/ct-23-medias-et-accessibilite.md#ct-23-7) |

### Règles d’admission (ADR-020)

| Média | Formats | Plafonds cumulatifs |
| --- | --- | --- |
| Photo | JPEG, PNG, WebP | 10 photos par publication ; 10 Mo par photo |
| Musique | MP3, M4A | 10 min et 50 Mo |
| Vidéo classique | MP4 | 5 min et 250 Mo |
| Short | MP4 vertical 9:16 | 90 s et 150 Mo |

## À préciser ou vérifier

Les questions ouvertes ne sont pas des exigences de livraison. [Voir les points à valider dans la spécification](../../specs/spec-23-medias-et-accessibilite.md#points-à-valider).
