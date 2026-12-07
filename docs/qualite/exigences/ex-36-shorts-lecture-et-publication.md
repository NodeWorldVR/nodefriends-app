# EX-36 · Shorts : lecture, éligibilité et retour

[Sommaire](README.md) · [SPEC-36](../../specs/spec-36-shorts-lecture-et-publication.md) · [Cas de test](../cas-de-test/ct-36-shorts-lecture-et-publication.md)

## Exigences fonctionnelles

Le registre conserve les identifiants EF existants. La spécification et, le cas échéant, l’arbitrage cité dans celle-ci restent les références.

| ID | Statut repris de la source | Exigence | Cas reliés |
| --- | --- | --- | --- |
| EF-36.1 | Confirmé | Shorts ouvre une vue plein écran, vidéo verticale, défilement vertical et un seul Short au premier plan. La navigation globale ne reste pas visible dans le lecteur. | [CT-36.1](../cas-de-test/ct-36-shorts-lecture-et-publication.md#ct-36-1), [CT-36.2](../cas-de-test/ct-36-shorts-lecture-et-publication.md#ct-36-2) |
| EF-36.2 | Confirmé | « Short » est une famille de publication du MVP, distincte de « Vidéo » dans le compositeur. | Pas de lien CA établi ; voir le registre des écarts et les cas du domaine |
| EF-36.3 | Proposition MVP | Prévoir une sortie visible et une commande alternative au geste vertical. Quand le lecteur change de vidéo ou quitte la vue, seul le contenu au premier plan peut jouer. | [CT-36.3](../cas-de-test/ct-36-shorts-lecture-et-publication.md#ct-36-3) |
| EF-36.4 | Proposition MVP | Un fichier non accepté comme Short ne devient pas automatiquement un post vidéo. L’auteur peut ajuster son choix sans confondre échec et réussite. | [CT-36.4](../cas-de-test/ct-36-shorts-lecture-et-publication.md#ct-36-4) |
| EF-36.5 | Confirmé | Admettre un Short MP4 vertical 9:16, de 90 s et 150 Mo maximum. | [CT-36.6](../cas-de-test/ct-36-shorts-lecture-et-publication.md#ct-36-6) |

## À préciser ou vérifier

Les questions ouvertes ne sont pas des exigences de livraison. [Voir les points à valider dans la spécification](../../specs/spec-36-shorts-lecture-et-publication.md#points-à-valider).
