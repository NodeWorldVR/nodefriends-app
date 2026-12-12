# CT-27 · Messagerie, droits et envoi

[Sommaire](README.md) · [Exigences](../exigences/ex-27-messagerie-droits-et-envoi.md) · [Critères de la spec](../../specs/spec-27-messagerie-droits-et-envoi.md#critères-dacceptation)

**État : recette locale partielle avec Messenger simulé.** La recette à deux clients réels reste à faire ; le staging est reporté.

## CT-27-1

- **Références :** CA-27.1 · EF-27.1, EF-27.2.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : une conversation avec un ami.
- **Action :** Exécuter : l’utilisateur sélectionne **Message** sur sa ligne.
- **Attendu :** le destinataire affiché est cette personne.
- **Résultat réel :** non exécuté.

## CT-27-2

- **Références :** CA-27.2 · EF-27.3.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : un compte tiers.
- **Action :** Exécuter : il tente d’ouvrir l’échange.
- **Attendu :** aucun contenu ni participant ne lui est révélé.
- **Résultat réel :** non exécuté.

## CT-27-3

- **Références :** CA-27.3 · EF-27.8.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : un blocage pendant une rédaction.
- **Action :** Exécuter : l’expéditeur tente d’envoyer.
- **Attendu :** Si un blocage survient pendant la rédaction, le texte non envoyé reste dans l’onglet sans être livré ni renvoyé automatiquement. L’historique reste en lecture seule.
- **Résultat réel :** vérifié localement avec [Messenger simulé](../../../tests/e2e-db/messages.spec.ts).

## CT-27-4

- **Références :** CA-27.4 · EF-27.4.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : un texte vide ou seulement composé d’espaces.
- **Action :** Exécuter : la personne tente d’envoyer.
- **Attendu :** aucun message n’est ajouté.
- **Résultat réel :** non exécuté.

## CT-27-5

- **Références :** CA-27.5 · EF-27.4, EF-27.5.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : un envoi dont le résultat est perdu.
- **Action :** Actualiser le fil après la perte de la confirmation d’un envoi déjà accepté.
- **Attendu :** NodeFriends relit l’historique et retrouve un seul exemplaire, sans nouveau POST. Ce n’est pas une garantie d’idempotence d’un nouvel envoi.
- **Résultat réel :** vérifié localement avec [Messenger simulé](../../../tests/e2e-db/messages.spec.ts).

## CT-27-6

- **Références :** CA-27.6 · EF-27.3.
- **Portée :** Confirmé, à vérifier en staging.
- **Préconditions :** Préparer : la même paire de comptes avec une conversation Messenger.
- **Action :** Exécuter : un message est envoyé depuis NodeFriends et un autre depuis Messenger.
- **Attendu :** ils se retrouvent dans le même fil et le même historique dans les deux applications, après reconnexion également (recette staging à exécuter).
- **Résultat réel :** non exécuté.

## CT-27-7

- **Références :** CA-27.7 · EF-27.7.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : deux non-amis sans fil accepté.
- **Action :** Exécuter : l’un commence un échange.
- **Attendu :** une demande de message remplace l’ouverture directe ; après acceptation, une fin d’amitié n’empêche pas l’envoi dans le fil accepté, sauf blocage.
- **Résultat réel :** non exécuté.

## CT-27-8

- **Références :** CA-27.8 · EF-27.8.
- **Portée :** Confirmé, à vérifier en staging.
- **Préconditions :** Préparer : un fil accepté avec historique.
- **Action :** Exécuter : un blocage est appliqué.
- **Attendu :** les deux applications empêchent un nouvel envoi dans les deux sens sans effacer l’historique (recette staging à exécuter).
- **Résultat réel :** non exécuté.

## CT-27-B1 · Compte bêta en attente VR face à la messagerie

- **Références :** A-06 · A-12 · ADR-017 · CA-27.6 · CA-16.7.
- **Portée :** Sondage staging · résultat à arbitrer en cas de refus.
- **Préconditions :** Compte invité en attente du jeu, compte invité et admis au jeu servant de témoin, deux sessions de test Messenger/NodeFriends et un échange autorisé.

### Actions

Vérifier séparément la liste et l’historique REST, l’envoi REST, la réception WebSocket et le rattrapage après reconnexion pour les deux comptes. Noter les succès, refus ou prérequis d’intégration manquants.

### Attendu

L’invitation permet l’entrée NodeFriends sans accorder l’accès au jeu. Un refus de la messagerie chez le compte en attente doit être documenté puis arbitré, pas contourné ni présenté comme confirmé avant l’essai.

**Résultat réel :** non exécuté.
