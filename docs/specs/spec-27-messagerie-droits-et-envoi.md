# SPEC-27 — Messagerie, droits et envoi

## Objectif
Permettre les échanges privés et rendre évident si un message est envoyé ou doit être repris, sans confondre envoi et lecture.

## Acteurs et préconditions
Expéditeur, destinataire et participant à une conversation ; personnes connectées avec autorisations dépendant des règles de contact et du blocage.

## Exigences fonctionnelles
- **EF-27.1 — Confirmé.** La messagerie PC présente une liste, **Rechercher une conversation**, l’échange sélectionné et **Écrire un message…**. **Messages** est accessible sur mobile.
- **EF-27.2 — Confirmé (interface).** Depuis **Mes amis**, **Message** permet d’accéder à un échange. Le contrôle de message est illustré dans **Confidentialité** ; il ne valide pas une règle d’accès divergente de Messenger.
- **EF-27.3** — **Confirmé.** NodeFriends réutilise les conversations et règles de NodeWorld VR Messenger via l’API REST et le WebSocket existants. Un participant autorisé retrouve l’historique partagé ; aucun nouveau stockage de messages.
- **EF-27.4 — Proposition MVP.** Ne pas envoyer un texte vide. Distinguer « en cours », « envoyé » et « échec ». Un statut « envoyé » n’est pas une preuve de lecture par le destinataire.
- **EF-27.5** — **Confirmé.** En cas de confirmation d’envoi perdue, garder le texte et afficher « Envoi non confirmé ». Actualiser relit seulement l’historique ; aucun nouvel envoi automatique ni réessai garanti sans doublon. Le service Messenger reste l’unique source d’historique.
- **EF-27.6 — Après MVP.** Pièces jointes, messages de groupe, accusés de lecture et appels à cadrer séparément.
- **EF-27.7** — **Confirmé.** Un ami confirmé peut initier un échange direct ; entre non-amis, une nouvelle conversation passe par une demande. Après acceptation du fil, la fin de l’amitié seule ne bloque pas l’envoi.
- **EF-27.8** — **Confirmé.** Un blocage interdit les nouveaux envois dans les deux sens et conserve l’historique en lecture seule. La cohérence entre les deux applications doit être vérifiée en staging.

## Parcours principaux

1. Depuis NodeFriends, ouvrir une conversation existante et retrouver le même fil dans Messenger.
2. Initier un échange direct en tant qu’amis ; reproduire entre non-amis et vérifier la demande avant l’envoi ordinaire.
3. Depuis un fil accepté, retirer l’amitié puis essayer un nouvel envoi ; appliquer ensuite un blocage et vérifier que les deux clients passent en lecture seule sans perdre le fil.


## États et cas limites
| Situation | Résultat observable proposé |
| --- | --- |
| Destinataire joignable | Composition et envoi possibles |
| Contact refusé ou devenu indisponible | Pas de livraison, message neutre, texte non perdu |
| Envoi en cours | Indication distincte de la réussite |
| Confirmation perdue | Texte conservé, historique actualisable sans renvoi |
| Tiers ouvre une conversation par lien | Pas de participants, de texte ni d’extrait révélés |

## Critères d’acceptation
- **CA-27.1 (EF-27.1/EF-27.2)** Étant donné une conversation avec un ami, quand l’utilisateur sélectionne **Message** sur sa ligne, alors le destinataire affiché est cette personne.
- **CA-27.2 (EF-27.3)** Étant donné un compte tiers, quand il tente d’ouvrir l’échange, alors aucun contenu ni participant ne lui est révélé.
- [x] **CA-27.3 — Vérifié localement.** Si un blocage survient pendant la rédaction, le texte non envoyé reste dans l’onglet sans être livré ni renvoyé automatiquement. L’historique reste en lecture seule. [Scénario Playwright avec Messenger simulé](../../tests/e2e-db/messages.spec.ts).
- **CA-27.4 (EF-27.4)** Étant donné un texte vide ou seulement composé d’espaces, quand la personne tente d’envoyer, alors aucun message n’est ajouté.
- **CA-27.5 (EF-27.4/EF-27.5)** Étant donné un envoi dont le résultat est perdu, quand l’expéditeur actualise la conversation, alors aucune seconde écriture n’est effectuée et seul l’historique du service est affiché.
- [ ] **CA-27.6** — Étant donné la même paire de comptes avec une conversation Messenger, quand un message est envoyé depuis NodeFriends et un autre depuis Messenger, alors ils se retrouvent dans le même fil et le même historique dans les deux applications, après reconnexion également (recette staging à exécuter).
- [ ] **CA-27.7** — Étant donné deux non-amis sans fil accepté, quand l’un commence un échange, alors une demande de message remplace l’ouverture directe ; après acceptation, une fin d’amitié n’empêche pas l’envoi dans le fil accepté, sauf blocage.
- [ ] **CA-27.8** — Étant donné un fil accepté avec historique, quand un blocage est appliqué, alors les deux applications empêchent un nouvel envoi dans les deux sens sans effacer l’historique (recette staging à exécuter).

## Points à valider

- Recetter en staging les sessions et jetons, l’identité commune, la synchronisation/correspondance des fils par les transports existants et la propagation des blocages dans les deux applications. Aucune validation live n’est présumée.
- Présentation mobile, états non lus, accusés, pièces jointes, rejeu garanti sans doublon, hors MVP sans contrat correspondant côté Messenger.


## Références
Maquettes « Messagerie », « Amis », « Paramètres → Confidentialité » ; [recherche](spec-24-recherche-et-decouverte.md).
- [ADR-017 — Messagerie partagée et blocage](../adrs/adr-017-messagerie-partagee-et-blocage.md)
