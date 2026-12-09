# SPEC-19 · Relations et invitations entre membres

> Périmètre : écran « Amis » avec demandes et liste **confirmé** ; relations et transitions **partagées avec NodeWorld**.

## Objectif

Permettre de demander une relation d’amitié, d’y répondre et de comprendre à tout moment si la relation existe. Ne pas confondre une demande d’ami avec une demande d’accès à un groupe.

## Acteurs et préconditions

- Demandeur et destinataire connectés, disposant chacun d’un profil et autorisés à entrer en relation.
- Seul le destinataire traite sa demande reçue ; le demandeur ne peut pas s’auto-accepter.
- Le comportement en présence d’un blocage dépend de la [règle de blocage](spec-21-blocage-et-masquage.md).

## Exigences fonctionnelles

| ID | Niveau | Comportement observable |
| --- | --- | --- |
| EF-19.1 | Confirmé | La destination « Amis » affiche des demandes et une liste d’amis, conformément au visuel desktop validé. |
| EF-19.2 | Proposition MVP | Envoyer une demande à un autre membre admissible crée une seule demande en attente ; répéter l’action ne duplique pas la demande. Une demande à soi-même n’est pas possible. |
| EF-19.3 | Proposition MVP | Le destinataire peut accepter ou refuser une demande reçue. Après acceptation, la relation apparaît pour les deux membres ; après refus, la demande n’est plus traitable. |
| EF-19.4 | Proposition MVP | Le demandeur peut annuler une demande encore en attente. Un membre peut retirer une amitié ; les deux vues cessent alors de considérer les personnes comme amies. |
| EF-19.5 | Bloqué par arbitrage | Décider du traitement des demandes croisées, des délais éventuels après refus, de l’expiration et des règles contre les sollicitations répétées. |
| EF-19.6 | Confirmé | Un blocage met fin à l’amitié et interdit de nouvelles demandes dans les deux sens ; lever le blocage ne recrée pas l’amitié. |
| EF-19.7 | Confirmé | Si l’admission VR du demandeur empêche l’envoi, NodeFriends conserve la demande dans sa base, sans la présenter comme envoyée. À l’ouverture d’Amis, NodeFriends reprend automatiquement les demandes en attente dès que le service accepte le compte. |

## Parcours principaux

1. **Envoyer** : depuis le profil d’un autre membre, sélectionner l’ajout. L’action affiche une demande en attente et la relation ne donne encore aucun droit réservé aux amis.
2. **Répondre** : depuis les demandes reçues, choisir accepter ou refuser. En cas d’acceptation, la demande quitte la liste des demandes et l’amitié apparaît dans les deux listes.
3. **Retirer ou annuler** : annuler une demande envoyée encore active, ou retirer une relation existante. Les écrans concernés reflètent le nouvel état.

## États et cas limites

| État initial | Action proposée | État résultat |
| --- | --- | --- |
| Aucune relation | Envoi par un demandeur admissible | Demande en attente |
| En attente | Acceptation par le destinataire | Amis |
| En attente | Refus par le destinataire, ou annulation par le demandeur | Aucune relation active |
| Amis | Retrait par l’un ou l’autre | Aucune relation active |
| Demande déjà traitée ou annulée | Tentative depuis un écran ancien | Restituer l’état actuel sans nouvelle transition |
| Deux demandes croisées avant synchronisation | Deuxième envoi | L’API NodeWorld tranche ; une demande inverse déjà en attente est acceptée |

## Critères d’acceptation

- **CA-19.1 [EF-19.1, confirmé]** Étant donné le layout desktop connecté, quand le membre ouvre « Amis », alors il voit les demandes et la liste d’amis.
- **CA-19.2 [EF-19.2, validé : comportement NodeWorld]** Étant donné qu’A et B ne sont pas amis, quand A envoie deux fois la même demande, alors B ne reçoit qu’une demande en attente.
- **CA-19.3 [EF-19.3, validé : comportement NodeWorld]** Étant donné une demande reçue et active, quand B l’accepte, alors la demande disparaît de sa liste et A comme B voient l’amitié.
- **CA-19.4 [EF-19.3, validé : comportement NodeWorld]** Étant donné que B a refusé la demande, quand un écran ancien tente une acceptation, alors aucune amitié n’est créée.
- **CA-19.5 [EF-19.4, validé : comportement NodeWorld]** Étant donné qu’A a annulé sa demande, quand B rouvre sa liste, alors il ne peut plus l’accepter.
- **CA-19.6 [EF-19.4, validé : comportement NodeWorld]** Étant donné qu’A et B sont amis, quand A retire B, alors B ne figure plus dans sa liste et A ne figure plus dans celle de B.
- **CA-19.7 [EF-19.6, confirmé]** Étant donné deux amis, quand l’un bloque l’autre puis le débloque, alors ils ne sont plus amis et le déblocage seul ne rétablit pas la relation.

- **CA-19.8 [EF-19.7, confirmé]** Un invité en attente VR crée une demande depuis NodeFriends. Elle survit à la réouverture, reste dans sa liste locale et n’apparaît pas chez le destinataire. Une fois le demandeur admis côté NodeWorld, ouvrir Amis déclenche l’envoi et le destinataire ne reçoit qu’une demande, même si deux onglets s’ouvrent simultanément.
- **CA-19.9 [EF-19.7, confirmé]** Un refus NodeWorld qui n’est pas le refus explicite d’admission VR ne crée pas de demande locale.

## Points à valider

- Vérifier le contrat réel en staging, y compris si le compte est invité à NodeFriends mais attend encore l’accès VR.
- Recetter le sort des demandes déjà en attente quand un blocage est appliqué. Un fil Messenger déjà accepté suit ses propres règles après retrait d’amitié ([SPEC-27](spec-27-messagerie-droits-et-envoi.md)).


## Références

- Maquette desktop « Amis » approuvée ; couverture visuelle des demandes et de la liste.
- [Profils publics](spec-18-profils-publics.md) · [Droits et audiences](spec-20-droits-et-audiences.md) · [Blocage et masquage](spec-21-blocage-et-masquage.md).
