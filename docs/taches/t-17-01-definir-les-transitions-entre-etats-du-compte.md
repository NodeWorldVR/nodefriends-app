# T-17.01 — Définir les transitions entre états du compte

- **Fonctionnalité :** [F-17 · Cycle de vie du compte](../fonctionnalites/f-17-cycle-de-vie-compte.md)
- **Type :** Cadrage fonctionnel
- **Lot indicatif :** MVP public proposé
- **État :** Arbitrages de fermeture validés et documentés
- **Références :** [SPEC-17 · Cycle de vie du compte](../specs/spec-17-cycle-de-vie-compte.md) · [Sommaire des tâches](README.md)

## Objectif

Définir les transitions entre états du compte.

## Périmètre et travail

- **EF-17.1** — **Confirmé.** Les paramètres comportent une entrée « Compte » dans le sous-menu, sans seconde navigation latérale dédiée.
- **EF-17.5** — **Confirmé.** Permettre l’export NodeFriends avant la fermeture ; modalités pratiques et format à cadrer.

- Décision appliquée : Après fermeture confirmée : couper l’accès NodeFriends et retirer de l’affichage profil, posts, commentaires. Mettre à disposition l’annulation pendant 30 jours ; rien n’impose un effacement physique à cette échéance.

## Dépendances et décisions

La fermeture coupe immédiatement l’accès social NodeFriends. Pour annuler, se reconnecter avec NodeWorld VR, puis confirmer explicitement sur l’écran « Fermeture du profil NodeFriends » avant l’échéance. La connexion seule ne réactive pas le profil. L’annulation réaffiche le profil et les contenus selon les droits actuels, sans restaurer les contenus supprimés ou masqués par la modération.

Le seul responsable d’un groupe peut proposer sa reprise à un autre membre. Si personne n’a accepté à la fermeture, le groupe devient immédiatement en lecture seule, sans bloquer la démarche. Le destinataire peut encore accepter pendant les 30 jours et rétablir les échanges du groupe. L’offre prend fin à l’annulation ou à l’échéance. En cas d’annulation de la fermeture, seuls les groupes encore en lecture seule pour cette raison reviennent à leur ancien responsable.

Une archive demandée avant fermeture continue à se préparer. Le titulaire peut la récupérer après reconnexion, sans rouvrir le profil. Le délai reste de 24 h à partir du moment où le ZIP est prêt. L’écran de fermeture ne permet pas de lancer un nouvel export et l’avertissement demeure si Messenger n’a pas pu être inclus.

- [ADR-019](../adrs/adr-019-fermeture-et-beta.md)

- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [F-33 · Données personnelles et portabilité](../fonctionnalites/f-33-donnees-et-portabilite.md)
- [A-02 · Quels comptes servent à se connecter ?](./t-00-02-faire-valider-a-02-quels-comptes-servent-a-se-connecter.md)
- [A-09 · Quelles conséquences après fermeture de compte ?](./t-00-09-faire-valider-a-09-quelles-consequences-apres-fermeture-de-compte.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

Le compte commun est géré par NodeWorld VR. Ne pas assimiler la fermeture d’un accès NodeFriends à la suppression du compte commun ; les modalités de rétention restent à définir.

## Vérification

- [ ] **CA-17.1** — Étant donné les paramètres ouverts, quand le membre choisit « Compte », alors le même shell et son sous-menu intégré restent visibles.

- [ ] **Recette de l’arbitrage** — Distinguer clôture annulable dans le délai et fermeture définitive ; vérifier que le compte NodeWorld VR et l’historique Messenger ne changent pas.

**Preuve locale :** [E2E-15](../qualite/e2e/e2e-15.md) et `tests/e2e-db/account-closure.spec.ts`. Les champs de profil non arbitrés et le SSO réel restent hors de cette recette.

## Livrable attendu

Obtenir une règle produit écrite avec son périmètre, ou documenter le blocage. Mettre à jour les exigences concernées sans convertir une proposition en décision.
