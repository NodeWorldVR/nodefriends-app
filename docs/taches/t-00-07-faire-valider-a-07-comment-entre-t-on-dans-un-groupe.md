# T-00.07 — Faire valider A-07 : Comment entre-t-on dans un groupe

- **Type :** Décision
- **État :** Validée le 7 décembre 2026
- **Source :** [Registre des arbitrages](../produit/arbitrages.md) · [ADR existants](../adrs/README.md)

## Question

Comment entre-t-on dans un groupe ?

## Périmètre validé

Dès le MVP, les groupes ouverts proposent l’adhésion directe ; les groupes privés, la demande ou l’invitation. Un groupe privé est découvrable mais ses publications ne sont lisibles que par ses membres. Seuls les membres publient ; les responsables gèrent les admissions. Quitter ne supprime pas automatiquement les publications antérieures.

## Suite et périmètre non décidé

L’accès anonyme aux publications des groupes ouverts n’est pas fixé ; modalités détaillées de gestion des admissions et des rôles à cadrer sans extrapoler.

## Vérification de clôture

- [x] Choix de Nicolas et périmètre documentés.
- [x] Points non validés explicitement distingués.

## Recette à préparer (pas exécutée)

- [ ] Un non-membre trouve le groupe privé sans lire ses posts ; après admission il peut publier ; son départ retire son accès de membre sans effacer automatiquement son ancien post.

[ADR-018](../adrs/adr-018-groupes-et-moderation.md)

## Fonctionnalités concernées

- [F-08 · Groupes](../fonctionnalites/f-08-groupes.md)
- [F-26 · Groupes, adhésion et rôles](../fonctionnalites/f-26-groupes-adhesion-et-roles.md)
