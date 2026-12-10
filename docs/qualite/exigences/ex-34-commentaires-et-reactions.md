# EX-34 · Vies des commentaires et des réactions

[Sommaire](README.md) · [SPEC-34](../../specs/spec-34-commentaires-et-reactions.md) · [Cas de test](../cas-de-test/ct-34-commentaires-et-reactions.md)

## Exigences fonctionnelles

Le registre conserve les identifiants EF existants. La spécification et, le cas échéant, l’arbitrage cité dans celle-ci restent les références.

| ID | Statut repris de la source | Exigence | Cas reliés |
| --- | --- | --- | --- |
| EF-34.1 | Confirmé | Le sélecteur Classique montre une réaction en cours (« J’adore » survolée). Ni le survol ni le déplacement du focus ne confirment un choix. | [CT-34.1](../cas-de-test/ct-34-commentaires-et-reactions.md#ct-34-1) |
| EF-34.2 | Confirmé | La page de détail montre un champ de commentaire et des actions « J’aime » et « Répondre » sous les commentaires. | Pas de lien CA établi ; voir le registre des écarts et les cas du domaine |
| EF-34.3 | Confirmé | Parmi les six réactions proposées, un membre autorisé peut en appliquer une par post, la remplacer ou la retirer. Réessayer le même choix ne crée pas une seconde réaction. | [CT-34.2](../cas-de-test/ct-34-commentaires-et-reactions.md#ct-34-2) |
| EF-34.4 | Confirmé | Un commentaire publié est distinct de la saisie non envoyée. Son auteur peut le modifier ou le retirer. S’il a des réponses, « Commentaire supprimé » remplace son texte et les réponses sont conservées. Il n’y a qu’un niveau de réponse. | [CT-34.3](../cas-de-test/ct-34-commentaires-et-reactions.md#ct-34-3) |
| EF-34.5 | Après MVP / proposition | Les réponses au-delà du premier niveau et l’historique public des modifications sont hors MVP. Les mentions avec contrôle d’accès sont incluses dès le MVP et détaillées dans SPEC-40. | Pas de lien CA établi ; voir le registre des écarts et les cas du domaine |

## À préciser ou vérifier

Les questions ouvertes ne sont pas des exigences de livraison. [Voir les points à valider dans la spécification](../../specs/spec-34-commentaires-et-reactions.md#points-à-valider).
