# T-17.01 — Définir les transitions entre états du compte

- **Fonctionnalité :** [F-17 · Cycle de vie du compte](../fonctionnalites/f-17-cycle-de-vie-compte.md)
- **Type :** Cadrage fonctionnel
- **Lot indicatif :** MVP public proposé
- **État :** À cadrer ; ne vaut pas autorisation de trancher
- **Références :** [SPEC-17 · Cycle de vie du compte](../specs/spec-17-cycle-de-vie-compte.md) · [Sommaire des tâches](README.md)

## Objectif

Définir les transitions entre états du compte.

## Périmètre et travail

- **EF-17.1** — **Confirmé.** Les paramètres comportent une entrée « Compte » dans le sous-menu, sans seconde navigation latérale dédiée.
- **EF-17.5** — **Proposition après MVP.** Permettre une demande de copie des données avec suivi et résultat destiné exclusivement au membre concerné, si l’export n’est pas retenu au premier lot.

## Dépendances et décisions

- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [F-33 · Données personnelles et portabilité](../fonctionnalites/f-33-donnees-et-portabilite.md)
- [A-02 · Quels comptes servent à se connecter ?](./t-00-02-faire-valider-a-02-quels-comptes-servent-a-se-connecter.md)
- [A-09 · Quelles conséquences après fermeture de compte ?](./t-00-09-faire-valider-a-09-quelles-consequences-apres-fermeture-de-compte.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

Le compte commun est géré par NodeWorld VR. Ne pas assimiler la fermeture d’un accès NodeFriends à la suppression du compte commun ; ce périmètre reste à arbitrer avant tout développement de fermeture.

## Vérification

- [ ] **CA-17.1** — Étant donné les paramètres ouverts, quand le membre choisit « Compte », alors le même shell et son sous-menu intégré restent visibles.

## Livrable attendu

Obtenir une règle produit écrite avec son périmètre, ou documenter le blocage. Mettre à jour les exigences concernées sans convertir une proposition en décision.
