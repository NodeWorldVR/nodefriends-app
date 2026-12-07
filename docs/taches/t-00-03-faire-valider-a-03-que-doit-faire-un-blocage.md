# T-00.03 — Faire valider A-03 : Que doit faire un blocage

- **Type :** Décision
- **État :** Validée le 7 décembre 2026
- **Source :** [Registre des arbitrages](../produit/arbitrages.md) · [ADR existants](../adrs/README.md)

## Question

Que doit faire un blocage ?

## Périmètre validé

Le blocage met fin à l’amitié, interdit tout nouveau message et toute demande d’ami entre les comptes, masque leurs profils et publications réciproquement lorsqu’ils sont connectés, même dans un groupe commun, et conserve l’historique des messages en lecture seule. Débloquer ne restaure pas l’amitié.

## Suite et périmètre non décidé

Vérifier en staging que les deux applications respectent le blocage. Sans compte identifié, une relation de blocage ne s’applique pas à la lecture d’un post Public.

## Vérification de clôture

- [x] Choix de Nicolas et périmètre documentés.
- [x] Points non validés explicitement distingués.

## Recette à préparer (pas exécutée)

- [ ] Bloquer dans NodeFriends puis contrôler les deux sens dans NodeFriends et Messenger : profils/contenus masqués côté social, ancien échange lisible mais envoi impossible ; après déblocage, aucune amitié n’est recréée.

[ADR-017](../adrs/adr-017-messagerie-partagee-et-blocage.md)

## Fonctionnalités concernées

- [F-21 · Blocage et masquage](../fonctionnalites/f-21-blocage-et-masquage.md)
- [F-27 · Messagerie, droits et envoi](../fonctionnalites/f-27-messagerie-droits-et-envoi.md)
- [F-39 · Liens directs, états d’accès et navigation](../fonctionnalites/f-39-liens-et-perte-acces.md)
