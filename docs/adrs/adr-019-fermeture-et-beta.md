# ADR-019 · Fermeture de profil et ouverture de la bêta

- **Statut :** Validé pour le MVP
- **Date :** 2026-12-07

## Contexte

Le compte est commun mais un accès NodeFriends peut être ouvert ou fermé sans changer l’admission au jeu VR ni l’historique partagé Messenger.

## Décision

Offrir l’export des données NodeFriends avant la fermeture du profil. La fermeture coupe l’accès NodeFriends et retire de l’affichage le profil, les publications et les commentaires. **30 jours** permettent d’annuler avant la fermeture définitive. Cela ne supprime ni le compte NodeWorld VR ni l’historique Messenger.

Ouvrir d’abord une bêta sur invitation. Un compte invité peut entrer même s’il attend encore l’accès au jeu VR ; l’invitation NodeFriends ne donne pas accès au jeu. Prévoir un canal d’aide identifiable pour la bêta. La liste d’invités est conservée dans NodeFriends et ne stocke que les UUID des comptes NodeWorld. Une identité Cognito ne suffit pas : retrouver le compte existant via NodeWorld puis vérifier sa présence sur la liste, sans modifier l’admission au jeu.

## Diagramme

```mermaid
flowchart LR
  K["Compte commun"] --> I{"Invitation NodeFriends"}
  I -->|Oui| A["Bêta NodeFriends"]
  A --> E["Préparer un ZIP privé en arrière-plan"]
  E --> M{"Volet Messenger complet ?"}
  M -->|Oui| Z["ZIP complet : 24 h"]
  M -->|Non| P["ZIP NodeFriends avec avertissement : 24 h"]
  A --> F["Fermeture du profil NodeFriends"]
  F --> R{"Annulation sous 30 jours"}
  R -->|Oui| A
  R -->|Non| D["Fermeture définitive NodeFriends"]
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

Modalité pratique pour annuler la fermeture, rétention et sauvegardes, règles de passation des groupes détenus, nombre d’invités et canal d’assistance précis.

## Références

- [ADR-010 · Identité commune](adr-010-identite-et-sso.md)
- [SPEC-17 · Cycle du compte](../specs/spec-17-cycle-de-vie-compte.md)
- [SPEC-33 · Portabilité](../specs/spec-33-donnees-et-portabilite.md)
