# T-19.03 — Recetter conflit, doublon et changement simultané

- **Fonctionnalité :** [F-19 · Relations et invitations entre membres](../fonctionnalites/f-19-relations-et-invitations.md)
- **Type :** Recette
- **Lot indicatif :** Socle bêta
- **État :** Vérifié en local avec l’API NodeWorld simulée ; recette réelle en attente
- **Références :** [SPEC-19 · Relations et invitations entre membres](../specs/spec-19-relations-et-invitations.md) · [Sommaire des tâches](README.md)

## Objectif

Recetter conflit, doublon et changement simultané.

## Périmètre et travail

- **EF-19.2** — **Règles NodeWorld validées pour NodeFriends.** Envoyer une demande à un autre membre admissible crée une seule demande en attente ; répéter l’action ne duplique pas la demande. Une demande à soi-même n’est pas possible.
- **EF-19.3** — **Règles NodeWorld validées pour NodeFriends.** Le destinataire peut accepter ou refuser une demande reçue. Après acceptation, la relation apparaît pour les deux membres ; après refus, la demande n’est plus traitable.
- **EF-19.4** — **Règles NodeWorld validées pour NodeFriends.** Le demandeur peut annuler une demande encore en attente. Un membre peut retirer une amitié ; les deux vues cessent alors de considérer les personnes comme amies.

## Dépendances et décisions

- [T-19.01 · Définir les états et actions d’une demande réciproque](./t-19-01-definir-les-etats-et-actions-dune-demande-reciproque.md)
- [T-19.02 · Raccorder les demandes sortantes, reçues et la fin d’amitié](./t-19-02-raccorder-les-demandes-sortantes-recues-et-la-fin-damitie.md)
- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-19.2** — Étant donné qu’A et B ne sont pas amis, quand A envoie deux fois la même demande, alors B ne reçoit qu’une demande en attente.
- [x] **CA-19.4** — Étant donné que B a refusé la demande, quand un écran ancien tente une acceptation, alors aucune amitié n’est créée.
- [x] **CA-19.6** — Étant donné qu’A et B sont amis, quand A retire B, alors B ne figure plus dans sa liste et A ne figure plus dans celle de B.

## Résultats locaux

Playwright a exécuté ces trois scénarios distincts sur l’écran Amis, avec de vraies sessions SSR sous PostgreSQL et une API NodeWorld simulée :

- Deux onglets envoient la même demande en parallèle : une seule ligne apparaît côté émetteur et côté destinataire ; aucune demande locale n’est créée lorsque NodeWorld accepte l’envoi.
- Le destinataire refuse dans un onglet puis utilise le bouton « Accepter » encore présent dans un ancien onglet. NodeFriends affiche une erreur ; après rechargement la demande a disparu et aucun des deux membres ne voit d’amitié.
- Le retrait d’une amitié la fait disparaître de la liste de son auteur puis de celle de l’autre membre à la prochaine lecture.

La recette vérifie le comportement NodeFriends, pas l’atomicité ni les réponses du service NodeWorld réel. Aucune action sur le service distant.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
