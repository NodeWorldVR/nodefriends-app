# EX-09 · Messagerie

[Sommaire](README.md) · [SPEC-09](../../specs/spec-09-messagerie.md) · [Cas de test](../cas-de-test/ct-09-messagerie.md)

## Exigences fonctionnelles

Le registre conserve les identifiants EF existants. La spécification et, le cas échéant, l’arbitrage cité dans celle-ci restent les références.

| ID | Statut repris de la source | Exigence | Cas reliés |
| --- | --- | --- | --- |
| EF-09.1 | Référence de maquette / parcours | Sur PC, liste des conversations avec recherche et aperçu, puis conversation sélectionnée avec historique et champ « Écrire un message… ». | [CT-09.1](../cas-de-test/ct-09-messagerie.md#ct-09-1) |
| EF-09.2 | Référence de maquette / parcours | Distinguer une rédaction d’un message envoyé. Appliquer les règles existantes de Messenger décrites dans SPEC-27 ; NodeFriends n’ajoute pas de filtre de contact propre à son interface. | [CT-09.2](../cas-de-test/ct-09-messagerie.md#ct-09-2) |
| EF-09.3 | Confirmé | NodeFriends ouvre le même échange que NodeWorld VR Messenger via son API REST et son WebSocket existants. L’historique est partagé, sans second stockage des messages. | [CT-09.3](../cas-de-test/ct-09-messagerie.md#ct-09-3) |

## À préciser ou vérifier

Les questions ouvertes ne sont pas des exigences de livraison. [Voir les points à valider dans la spécification](../../specs/spec-09-messagerie.md#points-à-valider).
