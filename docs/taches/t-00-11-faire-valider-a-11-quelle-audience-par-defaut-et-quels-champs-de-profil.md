# T-00.11 — Faire valider A-11 : Quelle audience par défaut et quels champs de profil

- **Type :** Décision
- **État :** Validée le 7 décembre 2026
- **Source :** [Registre des arbitrages](../produit/arbitrages.md) · [ADR existants](../adrs/README.md)

## Question

Quelle audience par défaut et quels champs de profil ?

## Périmètre validé

L’audience initiale des nouveaux posts est **Amis** ; l’auteur peut la modifier avant publication. Le mini-profil hors connexion montre uniquement nom affiché, pseudo et avatar ; bio et autres champs sont réservés aux membres autorisés. Les posts explicitement Public restent lisibles.

## Suite et périmètre non décidé

Affichage détaillé pour les membres et éventuelle indexation externe à préciser séparément.

## Vérification de clôture

- [x] Choix de Nicolas et périmètre documentés.
- [x] Points non validés explicitement distingués.

## Recette à préparer (pas exécutée)

- [ ] Ouvrir un nouveau compositeur et vérifier Amis ; en visite anonyme, constater uniquement les trois champs du mini-profil sans bio ni coordonnées.

[ADR-015](../adrs/adr-015-publication-et-visibilite.md)

## Fonctionnalités concernées

- [F-12 · Paramètres : Confidentialité](../fonctionnalites/f-12-parametres-confidentialite.md)
- [F-18 · Profils publics et profils d’autres membres](../fonctionnalites/f-18-profils-publics.md)
- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
