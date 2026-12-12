# EX-17 · Cycle de vie du compte

[Sommaire](README.md) · [SPEC-17](../../specs/spec-17-cycle-de-vie-compte.md) · [Cas de test](../cas-de-test/ct-17-cycle-de-vie-compte.md)

## Exigences fonctionnelles

Le registre conserve les identifiants EF existants. La spécification et, le cas échéant, l’arbitrage cité dans celle-ci restent les références.

| ID | Statut repris de la source | Exigence | Cas reliés |
| --- | --- | --- | --- |
| EF-17.1 | Confirmé | Les paramètres comportent une entrée « Compte » dans le sous-menu, sans seconde navigation latérale dédiée. | [CT-17.1](../cas-de-test/ct-17-cycle-de-vie-compte.md#ct-17-1) |
| EF-17.2 | Proposition MVP | L’écran distingue les données de compte des données du profil et ne montre au membre que ses propres informations. Une édition décrit ce qui est modifié, indique le succès seulement après prise en compte et affiche les erreurs à côté de la donnée concernée. | [CT-17.2](../cas-de-test/ct-17-cycle-de-vie-compte.md#ct-17-2), [CT-17.3](../cas-de-test/ct-17-cycle-de-vie-compte.md#ct-17-3) |
| EF-17.3 | Confirmé | Avant confirmation, proposer l’export des données NodeFriends et expliquer la coupure de l’accès NodeFriends, le retrait du profil, des posts et des commentaires de l’affichage et les 30 jours pour annuler. Annuler avant confirmation laisse l’état inchangé. | [CT-17.4](../cas-de-test/ct-17-cycle-de-vie-compte.md#ct-17-4) |
| EF-17.4 | Confirmé | La confirmation ferme l’accès ordinaire à NodeFriends et retire profil, posts et commentaires de l’affichage. La fermeture est annulable pendant 30 jours puis devient définitive. Elle ne modifie ni le compte NodeWorld VR ni l’historique partagé Messenger. | [CT-17.6](../cas-de-test/ct-17-cycle-de-vie-compte.md#ct-17-6), [CT-17.7](../cas-de-test/ct-17-cycle-de-vie-compte.md#ct-17-7) |
| EF-17.5 | Confirmé | Proposer avant fermeture le ZIP privé défini dans SPEC-33 : données NodeFriends et originaux, ainsi que les messages Messenger encore accessibles et leurs photos visibles si le service peut les fournir. Si Messenger est indisponible, prévenir avant de proposer le ZIP NodeFriends seul. Le compte NodeWorld VR reste inchangé. | [CT-17.5](../cas-de-test/ct-17-cycle-de-vie-compte.md#ct-17-5) |

## À préciser ou vérifier

Les questions ouvertes ne sont pas des exigences de livraison. [Voir les points à valider dans la spécification](../../specs/spec-17-cycle-de-vie-compte.md#points-à-valider).

**Précisions validées sur EF-17.4 :** reconnexion NodeWorld suivie d’une confirmation explicite ; rétablissement limité aux droits courants et aux groupes dont la seule restriction découle de la fermeture. La reprise par un membre volontaire est possible pendant le délai. Voir [E2E-15](../e2e/e2e-15.md).
