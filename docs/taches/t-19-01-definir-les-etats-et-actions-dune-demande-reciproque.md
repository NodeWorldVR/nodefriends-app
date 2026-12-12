# T-19.01 — Définir les états et actions d’une demande réciproque

- **Fonctionnalité :** [F-19 · Relations et invitations entre membres](../fonctionnalites/f-19-relations-et-invitations.md)
- **Type :** Cadrage fonctionnel
- **Lot indicatif :** Socle bêta
- **État :** Règle validée le 2026-12-09 ; recette d’intégration distincte
- **Références :** [SPEC-19 · Relations et invitations entre membres](../specs/spec-19-relations-et-invitations.md) · [Sommaire des tâches](README.md)

## Objectif

Définir les états et actions d’une demande réciproque.

## Périmètre et travail

- **EF-19.1** — **Confirmé.** La destination « Amis » affiche des demandes et une liste d’amis, conformément au visuel desktop validé.
- **EF-19.2** — **Proposition MVP.** Envoyer une demande à un autre membre admissible crée une seule demande en attente ; répéter l’action ne duplique pas la demande. Une demande à soi-même n’est pas possible.
- **EF-19.5** — **Validé.** Réutiliser les règles en vigueur dans l’API NodeWorld ; aucune seconde liste d’amis ni règle locale d’expiration ou d’anti-spam.

## Dépendances et décisions

- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Contrat retenu

Même liste d’amis et mêmes règles que NodeWorld, avec envoi depuis NodeFriends. L’API NodeWorld décide des transitions. Dans la version inspectée, une demande croisée sur une demande inverse déjà en attente vaut acceptation ; les doublons en attente sont refusés ; après refus, une nouvelle demande est possible sous la limite du service. Aucun délai d’expiration supplémentaire n’est appliqué par NodeFriends.

Les routes `/friends` exigent une admission à un canal NodeWorld dans le code inspecté. Un compte invité à la bêta NodeFriends reste admis à NodeFriends, même si ce service refuse les amitiés ; vérifier ce cas lors de la recette avant de modifier les droits.

[Contrat API inspecté](https://github.com/NodeWorldVR/nodeworldvr-api/blob/b9750ea3c3a413a26601107c9f8d0dd628fe6b94/src/routes/friends.ts)

## Vérification

- [ ] **CA-19.1** — Étant donné le layout desktop connecté, quand le membre ouvre « Amis », alors il voit les demandes et la liste d’amis.
- [ ] **CA-19.2** — Étant donné qu’A et B ne sont pas amis, quand A envoie deux fois la même demande, alors B ne reçoit qu’une demande en attente.
- [ ] **CA-19.3** — Étant donné une demande reçue et active, quand B l’accepte, alors la demande disparaît de sa liste et A comme B voient l’amitié.

## Livrable attendu

Obtenir une règle produit écrite avec son périmètre, ou documenter le blocage. Mettre à jour les exigences concernées sans convertir une proposition en décision.
