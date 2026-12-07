# T-00.01 — Faire valider A-01 : Peut-on lire une publication « Public » sans être connecté

- **Type :** Décision
- **État :** Validée le 7 décembre 2026
- **Source :** [Registre des arbitrages](../produit/arbitrages.md) · [ADR existants](../adrs/README.md)

## Question

Peut-on lire une publication « Public » sans être connecté ?

## Périmètre validé

Un post explicitement **Public** est lisible même sans compte. Une audience plus restrictive ne bénéficie pas de cet accès anonyme.

## Suite et périmètre non décidé

Indexation externe, interactions d’un visiteur et composition des aperçus externes restent ouvertes.

## Vérification de clôture

- [x] Choix de Nicolas et périmètre documentés.
- [x] Points non validés explicitement distingués.

## Recette à préparer (pas exécutée)

- [ ] Sans session, le lien du post Public permet de le lire ; le même parcours vers un post Amis n’en révèle pas le contenu.

[ADR-015](../adrs/adr-015-publication-et-visibilite.md)

## Fonctionnalités concernées

- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-24 · Recherche et découverte](../fonctionnalites/f-24-recherche-et-decouverte.md)
- [F-39 · Liens directs, états d’accès et navigation](../fonctionnalites/f-39-liens-et-perte-acces.md)
