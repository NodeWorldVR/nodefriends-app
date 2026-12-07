# EX-19 · Relations et invitations entre membres

[Sommaire](README.md) · [SPEC-19](../../specs/spec-19-relations-et-invitations.md) · [Cas de test](../cas-de-test/ct-19-relations-et-invitations.md)

## Exigences fonctionnelles

Le registre conserve les identifiants EF existants. La spécification et, le cas échéant, l’arbitrage cité dans celle-ci restent les références.

| ID | Statut repris de la source | Exigence | Cas reliés |
| --- | --- | --- | --- |
| EF-19.1 | Confirmé | La destination « Amis » affiche des demandes et une liste d’amis, conformément au visuel desktop validé. | [CT-19.1](../cas-de-test/ct-19-relations-et-invitations.md#ct-19-1) |
| EF-19.2 | Proposition MVP | Envoyer une demande à un autre membre admissible crée une seule demande en attente ; répéter l’action ne duplique pas la demande. Une demande à soi-même n’est pas possible. | [CT-19.2](../cas-de-test/ct-19-relations-et-invitations.md#ct-19-2) |
| EF-19.3 | Proposition MVP | Le destinataire peut accepter ou refuser une demande reçue. Après acceptation, la relation apparaît pour les deux membres ; après refus, la demande n’est plus traitable. | [CT-19.3](../cas-de-test/ct-19-relations-et-invitations.md#ct-19-3), [CT-19.4](../cas-de-test/ct-19-relations-et-invitations.md#ct-19-4) |
| EF-19.4 | Proposition MVP | Le demandeur peut annuler une demande encore en attente. Un membre peut retirer une amitié ; les deux vues cessent alors de considérer les personnes comme amies. | [CT-19.5](../cas-de-test/ct-19-relations-et-invitations.md#ct-19-5), [CT-19.6](../cas-de-test/ct-19-relations-et-invitations.md#ct-19-6) |
| EF-19.5 | Bloqué par arbitrage | Décider du traitement des demandes croisées, des délais éventuels après refus, de l’expiration et des règles contre les sollicitations répétées. | Pas de lien CA établi ; voir le registre des écarts et les cas du domaine |
| EF-19.6 | Confirmé | Un blocage met fin à l’amitié et interdit de nouvelles demandes dans les deux sens ; lever le blocage ne recrée pas l’amitié. | [CT-19.7](../cas-de-test/ct-19-relations-et-invitations.md#ct-19-7) |

## À préciser ou vérifier

Les questions ouvertes ne sont pas des exigences de livraison. [Voir les points à valider dans la spécification](../../specs/spec-19-relations-et-invitations.md#points-à-valider).
