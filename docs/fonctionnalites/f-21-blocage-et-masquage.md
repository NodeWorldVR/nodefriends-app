# F-21 — Blocage et masquage

- **Lot indicatif :** Blocage validé ; masquage personnel à arbitrer
- **État :** Blocage partagé raccordé et vérifié localement ; masquage personnel autonome après MVP.
- **Source de vérité :** [SPEC-21 · Blocage et masquage](../specs/spec-21-blocage-et-masquage.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Distinguer une action de protection qui modifie les interactions entre membres d’un réglage personnel qui modifie seulement ce qu’une personne voit.

## Acteurs et contexte

- Membre connecté qui agit sur un autre membre ou sur un contenu visible.
- Autre membre éventuellement concerné, sans capacité à annuler la décision du premier.
- Les cas de groupe partagé, d’amitié existante et d’ancienne conversation doivent être arbitrés avant de figer les écrans.

## Périmètre fonctionnel et niveau de validation

Le blocage est partagé avec NodeWorld VR et Messenger via l’API officielle de NodeWorld. Le membre peut bloquer depuis Amis, une conversation ou une publication connectée. Avant confirmation, NodeFriends annonce les effets sur les trois services. Les demandes d’amis déjà enregistrées chez NodeWorld sont retirées avec l’amitié. Le déblocage s’effectue dans **Paramètres → Confidentialité → Comptes bloqués**, sans restaurer l’amitié. Aucune seconde liste locale n’est créée.

- **EF-21.1** — **Proposition MVP.** Si la personne choisit « Bloquer », l’interface distingue cette action du masquage et indique avant validation les interactions affectées. Annuler ne modifie aucun état.
- **EF-21.2** — **Confirmé.** Bloquer met fin à l’amitié et interdit les nouvelles demandes et l’envoi de nouveaux messages dans les deux sens.
- **EF-21.3** — **Confirmé sur la relation.** Débloquer ne recrée pas l’amitié ni de demande. L’interface de gestion reste à recetter.
- **EF-21.4** — **Proposition après MVP.** « Masquer » retire un contenu de la vue personnelle du membre, sans le supprimer pour l’auteur ni modifier l’audience, l’amitié ou les droits de messagerie. Un retour permet d’annuler le masquage.
- **EF-21.5** — **Confirmé.** Les profils et posts sont masqués entre comptes connectés même en groupe commun ; l’ancien historique Messenger reste en lecture seule. Pas de relation de blocage applicable à une lecture anonyme.

> **Arbitrage produit validé.** Entre comptes connectés : le blocage met fin à l’amitié, empêche nouveaux messages et nouvelles demandes, masque les profils et les posts même en groupe commun. L’historique Messenger reste lisible mais non inscriptible ; lever le blocage ne recrée pas l’amitié. Un lecteur anonyme n’est pas associé à un blocage entre comptes.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-21.01](../taches/t-21-01-cadrer-les-effets-distincts-du-blocage-et-du-masquage.md) | Cadrer les effets distincts du blocage et du masquage | Cadrage fonctionnel |
| [T-21.02](../taches/t-21-02-appliquer-les-effets-aux-relations-contacts-et-surfaces-visibles.md) | Appliquer les effets aux relations, contacts et surfaces visibles | Réalisation / intégration |
| [T-21.03](../taches/t-21-03-recetter-le-deblocage-les-groupes-communs-et-les-liens-deja-recus.md) | Recetter le déblocage, les groupes communs et les liens déjà reçus | Recette |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- [F-19 · Relations et invitations entre membres](f-19-relations-et-invitations.md)
- [F-20 · Droits et audiences des contenus](f-20-droits-et-audiences.md)

**Décisions liées :** [A-03](../taches/t-00-03-faire-valider-a-03-que-doit-faire-un-blocage.md), [A-06](../taches/t-00-06-faire-valider-a-06-qui-peut-ecrire-a-qui.md), [A-07](../taches/t-00-07-faire-valider-a-07-comment-entre-t-on-dans-un-groupe.md)

- Traitement des demandes déjà pendantes, restitution dans la recherche et notifications, libellés et recette d’intégration de propagation des blocages dans Messenger.
- Arbitrer le masquage personnel séparément du blocage et du signalement.

## Validation de la fonctionnalité

- [ ] **CA-21.1** — Étant donné un membre qui ouvre « Bloquer », quand il annule la confirmation, alors son état relationnel ne change pas.
- [ ] **CA-21.2** — Étant donné qu’un blocage applicable est confirmé, quand une invitation d’ami directe est tentée depuis une page ancienne, alors aucune invitation n’est indiquée comme envoyée.
- [ ] **CA-21.3** — Étant donné deux membres soumis à la règle de blocage, quand l’un essaie d’envoyer un nouveau message direct, alors aucun message n’apparaît comme transmis au destinataire.
- [ ] **CA-21.4** — Étant donné un blocage actif, quand son auteur le lève, alors l’entrée disparaît de sa liste sans qu’une nouvelle demande ou relation soit créée automatiquement.
- [ ] **CA-21.5** — Étant donné deux lecteurs autorisés d’un post, quand le premier masque le post, alors sa vue n’affiche plus l’élément et le second continue de pouvoir le lire.
- [ ] **CA-21.6** — Étant donné un contenu nouvellement masqué, quand le membre annule le masquage, alors le contenu réapparaît s’il est toujours accessible.

**Recette des arbitrages validés (complément de cette vue) :**

- [ ] Deux comptes connectés bloqués, même dans un groupe commun, ne voient ni leurs profils ni leurs posts respectifs ; l’historique Messenger reste lisible, aucun nouvel envoi possible.

## Maquettes et références

- [Index des 22 maquettes](../maquettes/README.md)
- [ADR-017](../adrs/adr-017-messagerie-partagee-et-blocage.md)
