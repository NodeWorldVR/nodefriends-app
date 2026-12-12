# ADR-017 · Messenger partagé et règles de blocage

- **Statut :** Validé ; intégration à recetter en staging
- **Date :** 2026-12-07

## Contexte

NodeWorld Messenger utilise l’API REST pour les opérations de chat et le WebSocket NodeWorld pour recevoir les changements. Le service existant permet les demandes entre non-amis et conserve les conversations déjà acceptées. NodeFriends doit réutiliser ce service plutôt que maintenir une copie des messages.

## Décision

Réutiliser les **mêmes conversations, le même historique et les mêmes règles** que Messenger via l’API et le WebSocket existants. Échange direct entre amis, demande entre non-amis, conversation acceptée toujours utilisable après la fin de l’amitié sauf blocage. Pas de second magasin de messages. Cela n’ajoute pas de deuxième serveur métier à déployer pour NodeFriends : l’application dépend d’un service NodeWorld déjà en place.

Le blocage met fin à l’amitié et interdit nouveaux messages et demandes. Il masque les profils et publications entre ces deux comptes connectés, même dans leurs groupes communs. L’historique existant reste **en lecture seule** et n’est pas effacé. Débloquer ne rétablit pas automatiquement l’amitié. Un post Public peut rester lisible anonymement.

Le 2026-12-09, Nicolas a confirmé le partage de la liste d’amis et des règles NodeWorld, y compris l’envoi d’une demande depuis NodeFriends. Les opérations utilisent l’API `/friends` de NodeWorld sans seconde base de relations.

Quand l’API refuse explicitement le demandeur avec `403 Waitlist`, conserver l’intention d’envoi dans PostgreSQL NodeFriends, sans créer de relation ni indiquer que la demande a été transmise. NodeWorld n’a pas encore vérifié le destinataire à ce stade. À l’ouverture d’Amis, reprendre les demandes encore en attente si le service autorise de nouveau le demandeur, avec une seule transmission concurrente par demande locale. Un refus métier n’est pas contourné ; un résultat indéterminé n’est pas renvoyé en boucle. Aucune modification du schéma ni des droits côté NodeWorld.

**Blocage partagé.** Le blocage est partagé avec NodeWorld VR et Messenger via l’API officielle de NodeWorld. Le membre peut bloquer depuis Amis, une conversation ou une publication connectée. Avant confirmation, NodeFriends annonce les effets sur les trois services. Les demandes d’amis déjà enregistrées chez NodeWorld sont retirées avec l’amitié. Le déblocage s’effectue dans **Paramètres → Confidentialité → Comptes bloqués**, sans restaurer l’amitié. Aucune seconde liste locale n’est créée. L’API retire les demandes déjà enregistrées. Pour le blocage lancé depuis NodeFriends, le serveur coordonne la file locale avec le verrou de ligne déjà utilisé pour éviter deux renvois concurrents. Une confirmation annule dans les deux sens les demandes encore en attente dont le pseudo exact correspond à l’identité vérifiée. Les variantes incertaines, ou les demandes concernées si le blocage lui-même n’est pas confirmé, ne sont pas renvoyées automatiquement. Le déblocage via NodeFriends vérifie à nouveau la file avant de lever le blocage partagé.

**Reprise d’un envoi incertain.** **Confirmé.** En cas de confirmation d’envoi perdue, garder le texte et afficher « Envoi non confirmé ». Actualiser relit seulement l’historique ; aucun nouvel envoi automatique ni réessai garanti sans doublon. Le service Messenger reste l’unique source d’historique. Dans NodeFriends, le serveur ouvre le WebSocket NodeWorld (authentification par en-tête) et transmet au navigateur uniquement un signal de rafraîchissement. Les opérations et le contenu du fil restent obtenus via l’API chat côté serveur, sans exposer de jeton au navigateur.

## Application à l’interface

Remplacer le filtre local de messages de la maquette initiale par les règles effectives dans Confidentialité. Après blocage, retirer le champ de saisie des deux côtés et indiquer la lecture seule.

[Maquette de travail](../maquettes/parcours.html#messages)

## Diagramme

```mermaid
flowchart LR
  NF["NodeFriends"] --> REST["API chat NodeWorld"]
  MS["Messenger"] --> REST
  NF --> AMIS["API amis NodeWorld"]
  AMIS -->|"Waitlist"| PENDING["Intention d’envoi locale"]
  PENDING -->|"Ouverture d’Amis après admission"| AMIS
  REST --> DM["Conversations et historique partagés"]
  WS["WebSocket NodeWorld"] -->|"Signal de rafraîchissement"| NF
  WS --> MS
  NF -->|"Lister, bloquer, débloquer"| B["Blocages NodeWorld partagés"]
  B --> R["Pas de nouveaux messages ni demandes"]
  B --> H["Historique en lecture seule"]
  DM --> Q{"Blocage actif ?"}
  Q -->|Oui| H
  Q -->|Non| U{"Amis ou conversation acceptée ?"}
  U -->|Oui| V["Échange direct"]
  U -->|Non| W["Demande de message"]
```

## Alternatives étudiées

Un deuxième historique, la restriction aux seuls amis et le masquage de tout l’historique en cas de blocage n’ont pas été retenus.

## Conséquences et validation

Tester dans l’environnement de validation : même compte et même fil dans les deux clients, envoi visible de l’autre côté, demande de non-ami, blocage qui interdit l’envoi dans chaque client, historique lisible et resynchronisation après reconnexion. Vérifier la résolution des identités et la cohérence du blocage côté service, pas seulement la présence de boutons. Une lecture du code ne prouve pas l’intégration déployée.

## Points ouverts

Contrat d’authentification entre le client OIDC NodeFriends et les transports existants ; propagation des blocages sur les services réels et réconciliation éventuelle des actions effectuées uniquement hors de NodeFriends. Vérifier le refus `Waitlist` et la reprise de bout en bout contre le service réel. La parité complète des interfaces n’est pas décidée.

## Références

- [Messenger](https://github.com/NodeWorldVR/Messenger)
- [API amis](https://github.com/NodeWorldVR/nodeworldvr-api/blob/main/src/routes/friends.ts)
- [API de chat](https://github.com/NodeWorldVR/nodeworldvr-api/blob/main/src/routes/chat.ts)
- [Règles du service DM](https://github.com/NodeWorldVR/dm-microservice/blob/main/src/services/dms.ts)
- [SPEC-27 · Messagerie](../specs/spec-27-messagerie-droits-et-envoi.md)