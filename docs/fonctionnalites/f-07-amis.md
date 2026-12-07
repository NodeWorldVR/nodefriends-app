# F-07 — Amis

- **Lot indicatif :** Socle bêta
- **État :** Non commencé dans le projet documentaire ; décisions non confirmées à traiter séparément.
- **Source de vérité :** [SPEC-07 · Amis](../specs/spec-07-amis.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Consulter les demandes d’amis et retrouver ses contacts.

## Acteurs et contexte

- Membre connecté ; demandeur et destinataire.

## Périmètre fonctionnel et niveau de validation

- **EF-07.1** — Séparer « Demandes d’amis » et « Mes amis ». Les demandes visibles proposent « Accepter » ou « Refuser ».
- **EF-07.2** — Distinguer la recherche de personnes et la recherche dans la liste de ses amis. Un contact peut présenter un raccourci « Message ».

> **Arbitrage produit validé.** Le raccourci Message suit les règles Messenger : direct entre amis, demande de message entre non-amis, pas de nouvel échange en cas de blocage.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-07.01](../taches/t-07-01-afficher-et-traiter-les-demandes-recues.md) | Afficher et traiter les demandes reçues | Cadrage et réalisation |
| [T-07.02](../taches/t-07-02-afficher-et-filtrer-la-liste-damis.md) | Afficher et filtrer la liste d’amis | Réalisation / intégration |
| [T-07.03](../taches/t-07-03-ouvrir-une-conversation-depuis-le-raccourci-message.md) | Ouvrir une conversation depuis le raccourci Message | Recette / consolidation |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- [F-19 · Relations et invitations entre membres](f-19-relations-et-invitations.md)
- [F-21 · Blocage et masquage](f-21-blocage-et-masquage.md)

**Décisions liées :** [A-06](../taches/t-00-06-faire-valider-a-06-qui-peut-ecrire-a-qui.md)

- Demande sortante, retrait d’ami, règle exacte des suggestions et écran du profil d’un tiers.

## Validation de la fonctionnalité

- [ ] **CA-07.1** — Une demande refusée n’ajoute pas le demandeur à « Mes amis » ; une demande acceptée n’est plus en attente.
- [ ] **CA-07.2** — La recherche d’un ami ne montre pas des personnes absentes de la liste des amis.

## Maquettes et références

- [Amis PC](../maquettes/NodeFriends-amis-pc-menu-pleine-hauteur.webp)
- [ADR-017](../adrs/adr-017-messagerie-partagee-et-blocage.md)
