# EX-03 · Fil d’actualité

[Sommaire](README.md) · [SPEC-03](../../specs/spec-03-fil-actualite.md) · [Cas de test](../cas-de-test/ct-03-fil-actualite.md)

## Exigences fonctionnelles

Le registre conserve les identifiants EF existants. La spécification et, le cas échéant, l’arbitrage cité dans celle-ci restent les références.

| ID | Statut repris de la source | Exigence | Cas reliés |
| --- | --- | --- | --- |
| EF-03.1 | Référence de maquette / parcours | Le Fil d’actualité comporte exactement trois onglets au premier niveau : Classique, Galerie et Shorts. Pas de sous-onglets « Fil » ni « Mosaïque ». | [CT-03.1](../cas-de-test/ct-03-fil-actualite.md#ct-03-1) |
| EF-03.2 | Référence de maquette / parcours | Classique : flux vertical de publications, avec le texte, les médias et les interactions du post. Le compositeur utilise le libellé générique « Médias ». | [CT-03.1](../cas-de-test/ct-03-fil-actualite.md#ct-03-1) |
| EF-03.3 | Référence de maquette / parcours | Galerie : mosaïque de médias, pas une deuxième liste de posts. Une tuile peut représenter une photo, une vidéo ou une musique ; son ouverture mène au détail de la publication. | [CT-03.1](../cas-de-test/ct-03-fil-actualite.md#ct-03-1) |
| EF-03.4 | Référence de maquette / parcours | Shorts : lecteur immersif plein écran avec une vidéo verticale à la fois et parcours vertical entre les vidéos. | [CT-03.2](../cas-de-test/ct-03-fil-actualite.md#ct-03-2) |
| EF-03.5 | Confirmé | Au MVP, les trois modes partagent les mêmes sources autorisées : propres posts, amis, comptes dont l’abonnement est accepté et groupes rejoints, du plus récent au plus ancien ; chaque mode applique son éligibilité média. Aucun post Public hors réseau ne s’y ajoute automatiquement. | Pas de lien CA établi ; voir le registre des écarts et les cas du domaine |

## À préciser ou vérifier

Les questions ouvertes ne sont pas des exigences de livraison. [Voir les points à valider dans la spécification](../../specs/spec-03-fil-actualite.md#points-à-valider).
