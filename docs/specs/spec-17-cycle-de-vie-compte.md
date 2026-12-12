# SPEC-17 · Cycle de vie du compte

> Périmètre : entrée « Compte », export préalable et fermeture NodeFriends avec 30 jours pour annuler confirmés ; modalités de conservation à définir.

## Objectif

Définir ce qu’un membre peut consulter ou changer au sujet de son compte et rendre explicites les conséquences visibles d’un changement d’état.

## Acteurs et préconditions

- Membre connecté qui gère son propre compte depuis « Paramètres → Compte ».
- Personne hors session qui cherche à retrouver l’accès, ou ancien membre qui consulte une indication de fermeture. NodeWorld VR gère l’identification et la récupération du compte commun.
- Les modifications du profil visible par d’autres sont séparées de la gestion des informations privées du compte.

## Exigences fonctionnelles

| ID | Niveau | Comportement observable |
| --- | --- | --- |
| EF-17.1 | Confirmé | Les paramètres comportent une entrée « Compte » dans le sous-menu, sans seconde navigation latérale dédiée. |
| EF-17.2 | Proposition MVP | L’écran distingue les données de compte des données du profil et ne montre au membre que ses propres informations. Une édition décrit ce qui est modifié, indique le succès seulement après prise en compte et affiche les erreurs à côté de la donnée concernée. |
| EF-17.3 | Confirmé | Avant confirmation, proposer l’export des données NodeFriends et expliquer la coupure de l’accès NodeFriends, le retrait du profil, des posts et des commentaires de l’affichage et les 30 jours pour annuler. Annuler avant confirmation laisse l’état inchangé. |
| EF-17.4 | Confirmé | La confirmation ferme l’accès ordinaire à NodeFriends et retire profil, posts et commentaires de l’affichage. La fermeture est annulable pendant 30 jours puis devient définitive. Elle ne modifie ni le compte NodeWorld VR ni l’historique partagé Messenger. |
| EF-17.5 | Confirmé | Proposer avant fermeture le ZIP privé défini dans SPEC-33 : données NodeFriends et originaux, ainsi que les messages Messenger encore accessibles et leurs photos visibles si le service peut les fournir. Si Messenger est indisponible, prévenir avant de proposer le ZIP NodeFriends seul. Le compte NodeWorld VR reste inchangé. |

## Parcours principaux

1. **Consulter ou modifier** : ouvrir « Compte » et enregistrer un champ autorisé (proposition).
2. **Exporter puis décider** : accéder à l’export NodeFriends, lire la portée, puis ouvrir la confirmation de fermeture.
3. **Fermer ou revenir** : confirmer la fermeture NodeFriends ; pendant 30 jours, une voie d’annulation doit rester disponible sans donner accès à l’espace social ordinaire. Le titulaire doit se reconnecter avec NodeWorld VR et confirmer l’annulation sur l’écran dédié.


## Règles de fermeture et d’annulation

La fermeture coupe immédiatement l’accès social NodeFriends. Pour annuler, se reconnecter avec NodeWorld VR, puis confirmer explicitement sur l’écran « Fermeture du profil NodeFriends » avant l’échéance. La connexion seule ne réactive pas le profil. L’annulation réaffiche le profil et les contenus selon les droits actuels, sans restaurer les contenus supprimés ou masqués par la modération.

Le seul responsable d’un groupe peut proposer sa reprise à un autre membre. Si personne n’a accepté à la fermeture, le groupe devient immédiatement en lecture seule, sans bloquer la démarche. Le destinataire peut encore accepter pendant les 30 jours et rétablir les échanges du groupe. L’offre prend fin à l’annulation ou à l’échéance. En cas d’annulation de la fermeture, seuls les groupes encore en lecture seule pour cette raison reviennent à leur ancien responsable.

Une archive demandée avant fermeture continue à se préparer. Le titulaire peut la récupérer après reconnexion, sans rouvrir le profil. Le délai reste de 24 h à partir du moment où le ZIP est prêt. L’écran de fermeture ne permet pas de lancer un nouvel export et l’avertissement demeure si Messenger n’a pas pu être inclus.

## États et cas limites

| État | Comportement |
| --- | --- |
| Actif | Compte NodeFriends exploitable selon session et droits. |
| Confirmation non validée | Aucun changement ; le membre peut repartir. |
| Fermeture confirmée, dans les 30 jours | Accès NodeFriends coupé ; profil, posts et commentaires retirés de l’affichage ; annulation possible après reconnexion et confirmation. Compte NodeWorld VR et historique Messenger inchangés. |
| Délai écoulé sans annulation | Fermeture définitive ; aucune promesse sur la date d’effacement physique. |


## Critères d’acceptation

- **CA-17.1 [EF-17.1, confirmé]** Étant donné les paramètres ouverts, quand le membre choisit « Compte », alors le même shell et son sous-menu intégré restent visibles.
- **CA-17.2 [EF-17.2, proposition MVP]** Étant donné un champ de compte modifiable, quand le membre enregistre une valeur acceptée puis rouvre l’écran, alors cette valeur est affichée.
- **CA-17.3 [EF-17.2, proposition MVP]** Étant donné un champ de compte modifiable, quand le membre saisit une valeur refusée, alors l’écran décrit le problème et n’indique pas de succès.
- **CA-17.4 [EF-17.3, confirmé]** Étant donné la confirmation ouverte avec l’explication de la fermeture et de l’export préalable, quand le membre annule sans confirmer, alors son compte reste actif.
- **CA-17.5 [EF-17.5, confirmé]** Étant donné un membre qui prépare une fermeture, quand il consulte ses options avant confirmation, alors un export de ses données NodeFriends est disponible dans le parcours.
- **CA-17.6 [EF-17.4, confirmé]** Étant donné une fermeture confirmée depuis 29 jours, quand le titulaire fait vérifier son état, alors le profil, les posts et les commentaires ne sont plus affichés, l’accès NodeFriends reste fermé et l’annulation est encore possible ; le compte VR et les messages partagés sont inchangés.
- **CA-17.7 [EF-17.4, confirmé]** Étant donné une fermeture dont le délai de 30 jours est écoulé sans annulation, quand le titulaire essaie de l’annuler, alors elle est définitive et ne réactive pas son espace NodeFriends.

## Points à valider

- Champs éditables et vérifications nécessaires.
- Rétention, sauvegardes et effacement physique.


## Références

- Maquette « Paramètres → Compte » approuvée.
- [Inscription et accès](spec-16-inscription-et-acces.md) · [Profils publics](spec-18-profils-publics.md).
- [ADR-019 — Fermeture et bêta](../adrs/adr-019-fermeture-et-beta.md)
