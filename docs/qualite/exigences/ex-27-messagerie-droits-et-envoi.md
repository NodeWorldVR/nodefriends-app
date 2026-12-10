# EX-27 · Messagerie, droits et envoi

[Sommaire](README.md) · [SPEC-27](../../specs/spec-27-messagerie-droits-et-envoi.md) · [Cas de test](../cas-de-test/ct-27-messagerie-droits-et-envoi.md)

## Exigences fonctionnelles

Le registre conserve les identifiants EF existants. La spécification et, le cas échéant, l’arbitrage cité dans celle-ci restent les références.

| ID | Statut repris de la source | Exigence | Cas reliés |
| --- | --- | --- | --- |
| EF-27.1 | Confirmé | La messagerie PC présente une liste, Rechercher une conversation, l’échange sélectionné et Écrire un message…. Messages est accessible sur mobile. | [CT-27.1](../cas-de-test/ct-27-messagerie-droits-et-envoi.md#ct-27-1) |
| EF-27.2 | Confirmé | Depuis Mes amis, Message permet d’accéder à un échange. Le contrôle de message est illustré dans Confidentialité ; il ne valide pas une règle d’accès divergente de Messenger. | [CT-27.1](../cas-de-test/ct-27-messagerie-droits-et-envoi.md#ct-27-1) |
| EF-27.3 | Confirmé | NodeFriends réutilise les conversations et règles de NodeWorld VR Messenger via l’API REST et le WebSocket existants. Un participant autorisé retrouve l’historique partagé ; aucun nouveau stockage de messages. | [CT-27.2](../cas-de-test/ct-27-messagerie-droits-et-envoi.md#ct-27-2), [CT-27.6](../cas-de-test/ct-27-messagerie-droits-et-envoi.md#ct-27-6) |
| EF-27.4 | Proposition MVP | Ne pas envoyer un texte vide. Distinguer « en cours », « envoyé » et « échec ». Un statut « envoyé » n’est pas une preuve de lecture par le destinataire. | [CT-27.4](../cas-de-test/ct-27-messagerie-droits-et-envoi.md#ct-27-4), [CT-27.5](../cas-de-test/ct-27-messagerie-droits-et-envoi.md#ct-27-5) |
| EF-27.5 | Proposition MVP | Si la confirmation d’envoi est perdue, garder le texte et afficher « Envoi non confirmé ». Actualiser relit l’historique, sans réémettre le message ni garantir qu’un nouvel envoi serait sans doublon. En cas de blocage, garder la saisie dans l’onglet sans la livrer. | [CT-27.5](../cas-de-test/ct-27-messagerie-droits-et-envoi.md#ct-27-5) |
| EF-27.6 | Après MVP / proposition | Pièces jointes, messages de groupe, accusés de lecture et appels à cadrer séparément. | Pas de lien CA établi ; voir le registre des écarts et les cas du domaine |
| EF-27.7 | Confirmé | Un ami confirmé peut initier un échange direct ; entre non-amis, une nouvelle conversation passe par une demande. Après acceptation du fil, la fin de l’amitié seule ne bloque pas l’envoi. | [CT-27.7](../cas-de-test/ct-27-messagerie-droits-et-envoi.md#ct-27-7) |
| EF-27.8 | Confirmé | Un blocage interdit les nouveaux envois dans les deux sens et conserve l’historique en lecture seule. La cohérence entre les deux applications doit être vérifiée en staging. | [CT-27.3](../cas-de-test/ct-27-messagerie-droits-et-envoi.md#ct-27-3), [CT-27.8](../cas-de-test/ct-27-messagerie-droits-et-envoi.md#ct-27-8) |

## À préciser ou vérifier

Les questions ouvertes ne sont pas des exigences de livraison. [Voir les points à valider dans la spécification](../../specs/spec-27-messagerie-droits-et-envoi.md#points-à-valider).
