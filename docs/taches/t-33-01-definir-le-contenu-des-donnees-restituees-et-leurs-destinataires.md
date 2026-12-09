# T-33.01 — Définir le contenu des données restituées et leurs destinataires

- **Fonctionnalité :** [F-33 · Données personnelles et portabilité](../fonctionnalites/f-33-donnees-et-portabilite.md)
- **Type :** Cadrage fonctionnel
- **Lot indicatif :** MVP public proposé ; modalités à arbitrer
- **État :** Contenu, bénéficiaire et variante sans Messenger validés ; mode de préparation à trancher dans T-33.02
- **Références :** [SPEC-33 · Données personnelles et portabilité](../specs/spec-33-donnees-et-portabilite.md) · [Sommaire des tâches](README.md)

## Objectif

Définir le contenu des données restituées et leurs destinataires.

## Périmètre et travail

- **EF-33.1** — **Confirmé :** Paramètres → Compte montre « Télécharger mes données » et « Supprimer le compte » ; la suppression est présentée comme définitive. Les étapes après ces points d’entrée n’ont pas été maquettées.
- **EF-33.2** — **Proposition MVP :** Avant une demande d’export, indiquer le périmètre prévu, le résultat attendu et l’état visible. Distinguer demande reçue, archive disponible et tentative échouée ; ne pas annoncer un téléchargement terminé avant sa disponibilité.
- **EF-33.5** — Voir les conséquences confirmées de la fermeture NodeFriends dans l’ADR lié.

- Décision appliquée : Cadrer l’export des données NodeFriends avant fermeture. Ne pas faire de la fermeture un effacement de l’historique Messenger ni du compte commun.

**Périmètre validé du ZIP.** Le téléchargement est réservé au titulaire. Il regroupe un JSON de ses données NodeFriends (publications, commentaires et réglages), les fichiers originaux de sa bibliothèque privée, ainsi que les messages Messenger envoyés et reçus qu’il peut encore consulter et leurs photos jointes toujours visibles. Les photos Messenger sont les fichiers conservés par Messenger, pas les originaux avant envoi. L’export ne modifie ni les messages ni leur état lu/non lu. Hors contenu de ses échanges visibles, le ZIP n’exporte pas de fiches de tiers ni de dossiers de modération.

**Messenger indisponible : règle validée.** Proposer explicitement un ZIP NodeFriends seul, avec un avertissement qui indique que les messages et photos Messenger n’y figurent pas. Une absence réelle de messages, un refus d’accès (ex. attente VR) et un échec en cours de récupération sont des états distincts. Aucune récupération de conversation par la route qui marque la dernière page comme lue, ni contournement de la liste d’attente.

## Dépendances et décisions

- [ADR-019](../adrs/adr-019-fermeture-et-beta.md)

- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [A-09 · Quelles conséquences après fermeture de compte ?](./t-00-09-faire-valider-a-09-quelles-consequences-apres-fermeture-de-compte.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-33.1** — **Étant donné** que un membre ouvre Compte, **quand** il ne sélectionne aucun bouton, **alors** aucun export ni suppression n’est déclenché.
- [ ] **CA-33.2** — **Étant donné** que une demande est reçue mais l’archive n’est pas disponible, **quand** le membre vérifie son état, **alors** il ne lit pas « téléchargement terminé » et aucun fichier non prêt n’est proposé.
- [ ] **CA-33.5** — **Étant donné** que la suppression du compte est confirmée comme réalisée, **quand** l’ancien titulaire tente de rouvrir son espace, **alors** le compte supprimé ne redevient pas accessible par simple navigation.

- [ ] **Recette de l’arbitrage** — Le parcours propose un export avant confirmation, sans annoncer que le compte NodeWorld VR ou l’historique Messenger sont supprimés.

## Livrable attendu

Obtenir une règle produit écrite avec son périmètre, ou documenter le blocage. Mettre à jour les exigences concernées sans convertir une proposition en décision.
