# EX-39 · Liens directs, états d’accès et navigation

[Sommaire](README.md) · [SPEC-39](../../specs/spec-39-liens-et-perte-acces.md) · [Cas de test](../cas-de-test/ct-39-liens-et-perte-acces.md)

## Exigences fonctionnelles

Le registre conserve les identifiants EF existants. La spécification et, le cas échéant, l’arbitrage cité dans celle-ci restent les références.

| ID | Statut repris de la source | Exigence | Cas reliés |
| --- | --- | --- | --- |
| EF-39.1 | Confirmé | Dans le détail de publication ouvert depuis Galerie, « Retour à la galerie » est présenté ; ce n’est pas un accord sur l’URL ni le comportement hors Galerie. | [CT-39.1](../cas-de-test/ct-39-liens-et-perte-acces.md#ct-39-1) |
| EF-39.2 | Proposition MVP | L’accès par lien ne crée aucun droit. Le post, son média, son aperçu et ses commentaires suivent la même politique de visibilité. | [CT-39.2](../cas-de-test/ct-39-liens-et-perte-acces.md#ct-39-2) |
| EF-39.3 | Proposition MVP | Distinguer session à rétablir, contenu non disponible et panne générale pour les utilisateurs qui peuvent recevoir cette information sans fuite. | [CT-39.4](../cas-de-test/ct-39-liens-et-perte-acces.md#ct-39-4) |
| EF-39.4 | Proposition MVP | Un lecteur ayant perdu l’accès depuis un chargement précédent ne peut pas poursuivre une interaction. Il reçoit un retour lisible sans révéler la raison d’un blocage personnel. | [CT-39.3](../cas-de-test/ct-39-liens-et-perte-acces.md#ct-39-3) |
| EF-39.5 | Confirmé | Un post explicitement Public est lisible hors connexion par lien direct ; un post Amis ne l’est pas. Un blocage entre comptes connectés masque le Public pour le compte concerné, sans appliquer cette règle relationnelle au visiteur anonyme. | [CT-39.5](../cas-de-test/ct-39-liens-et-perte-acces.md#ct-39-5), [CT-39.6](../cas-de-test/ct-39-liens-et-perte-acces.md#ct-39-6) |

## À préciser ou vérifier

Les questions ouvertes ne sont pas des exigences de livraison. [Voir les points à valider dans la spécification](../../specs/spec-39-liens-et-perte-acces.md#points-à-valider).
