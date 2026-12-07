# F-19 — Relations et invitations entre membres

- **Lot indicatif :** Socle bêta
- **État :** Non commencé dans le projet documentaire ; décisions non confirmées à traiter séparément.
- **Source de vérité :** [SPEC-19 · Relations et invitations entre membres](../specs/spec-19-relations-et-invitations.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Permettre de demander une relation d’amitié, d’y répondre et de comprendre à tout moment si la relation existe. Ne pas confondre une demande d’ami avec une demande d’accès à un groupe.

## Acteurs et contexte

- Demandeur et destinataire connectés, disposant chacun d’un profil et autorisés à entrer en relation.
- Seul le destinataire traite sa demande reçue ; le demandeur ne peut pas s’auto-accepter.
- Le comportement en présence d’un blocage dépend de la [règle de blocage](../specs/spec-21-blocage-et-masquage.md).

## Périmètre fonctionnel et niveau de validation

- **EF-19.1** — **Confirmé.** La destination « Amis » affiche des demandes et une liste d’amis, conformément au visuel desktop validé.
- **EF-19.2** — **Proposition MVP.** Envoyer une demande à un autre membre admissible crée une seule demande en attente ; répéter l’action ne duplique pas la demande. Une demande à soi-même n’est pas possible.
- **EF-19.3** — **Proposition MVP.** Le destinataire peut accepter ou refuser une demande reçue. Après acceptation, la relation apparaît pour les deux membres ; après refus, la demande n’est plus traitable.
- **EF-19.4** — **Proposition MVP.** Le demandeur peut annuler une demande encore en attente. Un membre peut retirer une amitié ; les deux vues cessent alors de considérer les personnes comme amies.
- **EF-19.5** — **Bloqué par arbitrage.** Décider du traitement des demandes croisées, des délais éventuels après refus, de l’expiration et des règles contre les sollicitations répétées.

> **Arbitrages produit validés.** Le blocage met fin à l’amitié et interdit les nouvelles demandes ; le déblocage ne recrée pas l’amitié. Après une fin d’amitié sans blocage, un fil Messenger déjà accepté reste inscriptible, mais la lecture de posts Amis dépend du droit courant.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-19.01](../taches/t-19-01-definir-les-etats-et-actions-dune-demande-reciproque.md) | Définir les états et actions d’une demande réciproque | Cadrage fonctionnel |
| [T-19.02](../taches/t-19-02-raccorder-les-demandes-sortantes-recues-et-la-fin-damitie.md) | Raccorder les demandes sortantes, reçues et la fin d’amitié | Réalisation / intégration |
| [T-19.03](../taches/t-19-03-recetter-conflit-doublon-et-changement-simultane.md) | Recetter conflit, doublon et changement simultané | Recette |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- [F-16 · Inscription et accès](f-16-inscription-et-acces.md)

**Décisions liées :** Voir les points ouverts de la spécification ; aucune décision technique n’est déduite.

- Demandes croisées, demandes déjà pendantes lors du blocage, expiration et délais après refus.

## Validation de la fonctionnalité

- [ ] **CA-19.1** — Étant donné le layout desktop connecté, quand le membre ouvre « Amis », alors il voit les demandes et la liste d’amis.
- [ ] **CA-19.2** — Étant donné qu’A et B ne sont pas amis, quand A envoie deux fois la même demande, alors B ne reçoit qu’une demande en attente.
- [ ] **CA-19.3** — Étant donné une demande reçue et active, quand B l’accepte, alors la demande disparaît de sa liste et A comme B voient l’amitié.
- [ ] **CA-19.4** — Étant donné que B a refusé la demande, quand un écran ancien tente une acceptation, alors aucune amitié n’est créée.
- [ ] **CA-19.5** — Étant donné qu’A a annulé sa demande, quand B rouvre sa liste, alors il ne peut plus l’accepter.
- [ ] **CA-19.6** — Étant donné qu’A et B sont amis, quand A retire B, alors B ne figure plus dans sa liste et A ne figure plus dans celle de B.

## Maquettes et références

- [Index des 22 maquettes](../maquettes/README.md)
- [ADR-015](../adrs/adr-015-publication-et-visibilite.md)
- [ADR-017](../adrs/adr-017-messagerie-partagee-et-blocage.md)
