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
  A --> F["Fermeture du profil NodeFriends"]
  F --> R{"Annulation sous 30 jours"}
  R -->|Oui| A
  R -->|Non| D["Fermeture définitive NodeFriends"]
```

## Alternatives étudiées

La fermeture définitive sans possibilité d’annuler, la bêta réservée aux comptes déjà admis au jeu et l’ouverture immédiate à tous les comptes vérifiés n’ont pas été retenues.

## Conséquences et validation

Tester un compte invité en liste d’attente VR, puis un compte non invité. Recetter l’export avant fermeture, le retrait du profil et de ses contenus, l’annulation avant échéance, l’impossibilité de réactiver après échéance via ce parcours, et l’absence de changement dans NodeWorld VR et Messenger.

## Points ouverts

Format et contenu de l’export, modalité pratique pour annuler, rétention et sauvegardes, règles de passation des groupes détenus, nombre d’invités et canal d’assistance précis.

## Références

- [ADR-010 · Identité commune](adr-010-identite-et-sso.md)
- [SPEC-17 · Cycle du compte](../specs/spec-17-cycle-de-vie-compte.md)
- [SPEC-33 · Portabilité](../specs/spec-33-donnees-et-portabilite.md)
