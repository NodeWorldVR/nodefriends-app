# ADR-019 · Fermeture de profil et ouverture de la bêta

- **Statut :** Validé pour le MVP
- **Date :** 2026-12-07

## Contexte

Le compte est commun mais un accès NodeFriends peut être ouvert ou fermé sans changer l’admission au jeu VR ni l’historique partagé Messenger.

## Décision

Offrir l’export des données NodeFriends avant la fermeture du profil. La fermeture coupe l’accès NodeFriends et retire de l’affichage le profil, les publications et les commentaires. **30 jours** permettent d’annuler avant la fermeture définitive. Cela ne supprime ni le compte NodeWorld VR ni l’historique Messenger.

Ouvrir d’abord une bêta sur invitation. Un compte invité peut entrer même s’il attend encore l’accès au jeu VR ; l’invitation NodeFriends ne donne pas accès au jeu. Prévoir un canal d’aide identifiable pour la bêta. La liste d’invités est conservée dans NodeFriends et ne stocke que les UUID des comptes NodeWorld. Une identité Cognito ne suffit pas : retrouver le compte existant via NodeWorld puis vérifier sa présence sur la liste, sans modifier l’admission au jeu.

## Accès restreint et passation

La fermeture coupe immédiatement l’accès social NodeFriends. Pour annuler, se reconnecter avec NodeWorld VR, puis confirmer explicitement sur l’écran « Fermeture du profil NodeFriends » avant l’échéance. La connexion seule ne réactive pas le profil. L’annulation réaffiche le profil et les contenus selon les droits actuels, sans restaurer les contenus supprimés ou masqués par la modération.

Le seul responsable d’un groupe peut proposer sa reprise à un autre membre. Si personne n’a accepté à la fermeture, le groupe devient immédiatement en lecture seule, sans bloquer la démarche. Le destinataire peut encore accepter pendant les 30 jours et rétablir les échanges du groupe. L’offre prend fin à l’annulation ou à l’échéance. En cas d’annulation de la fermeture, seuls les groupes encore en lecture seule pour cette raison reviennent à leur ancien responsable.

Une archive demandée avant fermeture continue à se préparer. Le titulaire peut la récupérer après reconnexion, sans rouvrir le profil. Le délai reste de 24 h à partir du moment où le ZIP est prêt. L’écran de fermeture ne permet pas de lancer un nouvel export et l’avertissement demeure si Messenger n’a pas pu être inclus.

L’état de fermeture et les offres de reprise restent dans la base NodeFriends. Les sessions sociales antérieures ne sont pas réactivées par l’annulation. Le travail de préparation d’un ZIP déjà demandé continue sans restaurer l’accès social.

## Application à l’interface

Afficher « Bêta sur invitation » avant la création de compte. Séparer export et « Fermer mon compte NodeFriends ». Avant confirmation, annoncer les retraits immédiats, le maintien des autres services et les 30 jours pour annuler. Afficher ensuite la date limite réelle.

[Maquette de travail](../maquettes/parcours.html#compte)

## Diagramme

```mermaid
flowchart LR
  K["Compte commun"] --> I{"Invitation NodeFriends"}
  I -->|Oui| A["Bêta NodeFriends"]
  A --> E["Préparer un ZIP privé en arrière-plan"]
  E --> M{"Volet Messenger complet ?"}
  M -->|Oui| Z["ZIP complet : 24 h"]
  M -->|Non| P["ZIP NodeFriends avec avertissement : 24 h"]
  F["Fermeture du profil NodeFriends"]
  F --> O["Reconnexion NodeWorld VR : accès limité"]
  O --> X["Consulter le ZIP déjà demandé si disponible"]
  O --> R{"Confirmer l’annulation sous 30 jours ?"}
  F --> G["Groupe sans reprise : lecture seule"]
  G --> H["Acceptation dans les 30 jours : nouveau responsable"]
  R -->|Oui| A
  R -->|Non| D["Fermeture définitive NodeFriends"]
  I -->|Absente ou expirée| INV["Expliquer la condition et orienter vers l’aide"]
  A --> CONF["Proposer l’export puis expliquer les effets"]
  CONF -->|Renoncer| A
  CONF -->|Confirmer| F
```

## Alternatives étudiées

La fermeture définitive sans possibilité d’annuler, la bêta réservée aux comptes déjà admis au jeu et l’ouverture immédiate à tous les comptes vérifiés n’ont pas été retenues.

## Export avant fermeture

**Périmètre validé du ZIP.** Le téléchargement est réservé au titulaire. Il regroupe un JSON de ses données NodeFriends (publications, commentaires et réglages), les fichiers originaux de sa bibliothèque privée, ainsi que les messages Messenger envoyés et reçus qu’il peut encore consulter et leurs photos jointes toujours visibles. Les photos Messenger sont les fichiers conservés par Messenger, pas les originaux avant envoi. L’export ne modifie ni les messages ni leur état lu/non lu. Hors contenu de ses échanges visibles, le ZIP n’exporte pas de fiches de tiers ni de dossiers de modération.

**Messenger indisponible : règle validée.** Proposer explicitement un ZIP NodeFriends seul, avec un avertissement qui indique que les messages et photos Messenger n’y figurent pas. Une absence réelle de messages, un refus d’accès (ex. attente VR) et un échec en cours de récupération sont des états distincts. Aucune récupération de conversation par la route qui marque la dernière page comme lue, ni contournement de la liste d’attente.

La voie de récupération Messenger est préparée dans des commits candidats isolés, non fusionnés ni déployés. Depuis **Paramètres → Compte → Télécharger mes données**, la préparation se poursuit en arrière-plan, même si le membre ferme la page. Le ZIP prêt est disponible **24 heures après sa préparation** dans un espace privé et la session du titulaire est vérifiée à chaque téléchargement. Le fichier expire puis est supprimé par la maintenance ; une indisponibilité du stockage est retentée, sans réactiver le lien. Cette durée ne concerne pas la conservation des données du compte ou leurs sauvegardes. Les tâches sont conservées dans PostgreSQL NodeFriends, sans copie du jeton ; l’archive est privée dans le stockage S3-compatible déjà retenu. Aucune nouvelle infrastructure n’est ajoutée.

## Conséquences et validation

Tester un compte invité en liste d’attente VR, puis un compte non invité. Recetter l’export avant fermeture, le retrait du profil et de ses contenus, l’annulation avant échéance, l’impossibilité de réactiver après échéance via ce parcours, et l’absence de changement dans NodeWorld VR et Messenger.

## Points ouverts

Rétention et sauvegardes, nombre d’invités et canal d’assistance précis.

## Références

- [ADR-010 · Identité commune](adr-010-identite-et-sso.md)
- [SPEC-17 · Cycle du compte](../specs/spec-17-cycle-de-vie-compte.md)
- [SPEC-33 · Portabilité](../specs/spec-33-donnees-et-portabilite.md)
