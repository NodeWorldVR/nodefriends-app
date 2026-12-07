# T-17.01 — Définir les transitions entre états du compte

- **Fonctionnalité :** [F-17 · Cycle de vie du compte](../fonctionnalites/f-17-cycle-de-vie-compte.md)
- **Type :** Cadrage fonctionnel
- **Lot indicatif :** MVP public proposé
- **État :** À cadrer ou réaliser selon le périmètre validé ; points ouverts à arbitrer
- **Références :** [SPEC-17 · Cycle de vie du compte](../specs/spec-17-cycle-de-vie-compte.md) · [Sommaire des tâches](README.md)

## Objectif

Définir les transitions entre états du compte.

## Périmètre et travail

- **EF-17.1** — **Confirmé.** Les paramètres comportent une entrée « Compte » dans le sous-menu, sans seconde navigation latérale dédiée.
- **EF-17.5** — **Confirmé.** Permettre l’export NodeFriends avant la fermeture ; modalités pratiques et format à cadrer.

- Décision appliquée : Après fermeture confirmée : couper l’accès NodeFriends et retirer de l’affichage profil, posts, commentaires. Mettre à disposition l’annulation pendant 30 jours ; rien n’impose un effacement physique à cette échéance.

## Dépendances et décisions

- [ADR-019](../adrs/adr-019-fermeture-et-beta.md)

- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [F-33 · Données personnelles et portabilité](../fonctionnalites/f-33-donnees-et-portabilite.md)
- [A-02 · Quels comptes servent à se connecter ?](./t-00-02-faire-valider-a-02-quels-comptes-servent-a-se-connecter.md)
- [A-09 · Quelles conséquences après fermeture de compte ?](./t-00-09-faire-valider-a-09-quelles-consequences-apres-fermeture-de-compte.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

Le compte commun est géré par NodeWorld VR. Ne pas assimiler la fermeture d’un accès NodeFriends à la suppression du compte commun ; les modalités de rétention et d’annulation restent à définir.

## Vérification

- [ ] **CA-17.1** — Étant donné les paramètres ouverts, quand le membre choisit « Compte », alors le même shell et son sous-menu intégré restent visibles.

- [ ] **Recette de l’arbitrage** — Distinguer clôture annulable dans le délai et fermeture définitive ; vérifier que le compte NodeWorld VR et l’historique Messenger ne changent pas.

## Livrable attendu

Obtenir une règle produit écrite avec son périmètre, ou documenter le blocage. Mettre à jour les exigences concernées sans convertir une proposition en décision.
