# EX-21 · Blocage et masquage

[Sommaire](README.md) · [SPEC-21](../../specs/spec-21-blocage-et-masquage.md) · [Cas de test](../cas-de-test/ct-21-blocage-et-masquage.md)

## Exigences fonctionnelles

Le registre conserve les identifiants EF existants. La spécification et, le cas échéant, l’arbitrage cité dans celle-ci restent les références.

| ID | Statut repris de la source | Exigence | Cas reliés |
| --- | --- | --- | --- |
| EF-21.1 | Proposition MVP | Si la personne choisit « Bloquer », l’interface distingue cette action du masquage et indique avant validation les interactions affectées. Annuler ne modifie aucun état. | [CT-21.1](../cas-de-test/ct-21-blocage-et-masquage.md#ct-21-1) |
| EF-21.2 | Confirmé | Le blocage termine l’amitié, interdit de nouvelles demandes et nouveaux messages dans les deux sens et masque profils et publications entre comptes connectés, même dans un groupe commun. | [CT-21.2](../cas-de-test/ct-21-blocage-et-masquage.md#ct-21-2), [CT-21.3](../cas-de-test/ct-21-blocage-et-masquage.md#ct-21-3), [CT-21.8](../cas-de-test/ct-21-blocage-et-masquage.md#ct-21-8) |
| EF-21.3 | Confirmé | Lever le blocage ne recrée pas l’amitié. Retrouver la liste de ses blocages est montré dans Confidentialité ; le parcours exact reste à préciser. | [CT-21.4](../cas-de-test/ct-21-blocage-et-masquage.md#ct-21-4) |
| EF-21.4 | Après MVP / proposition | « Masquer » retire un contenu de la vue personnelle du membre, sans le supprimer pour l’auteur ni modifier l’audience, l’amitié ou les droits de messagerie. Un retour permet d’annuler le masquage. | [CT-21.5](../cas-de-test/ct-21-blocage-et-masquage.md#ct-21-5), [CT-21.6](../cas-de-test/ct-21-blocage-et-masquage.md#ct-21-6) |
| EF-21.5 | Confirmé | L’ancien historique partagé Messenger est conservé en lecture seule ; il n’est pas supprimé. La lecture anonyme d’un post Public n’applique pas le blocage entre comptes. | [CT-21.7](../cas-de-test/ct-21-blocage-et-masquage.md#ct-21-7) |

## À préciser ou vérifier

Les questions ouvertes ne sont pas des exigences de livraison. [Voir les points à valider dans la spécification](../../specs/spec-21-blocage-et-masquage.md#points-à-valider).
