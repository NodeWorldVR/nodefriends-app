# T-00.02 — Faire valider A-02 : Quels comptes servent à se connecter

- **Type :** Décision
- **État :** Validée le 7 décembre 2026
- **Source :** [Registre des arbitrages](../produit/arbitrages.md) · [ADR existants](../adrs/README.md)

## Question

Quels comptes servent à se connecter ?

## Décision validée

Compte commun géré par NodeWorld VR ; connexion unique dès le MVP via OIDC/Cognito existant avec le client existant choisi pour NodeFriends ; déconnexion limitée à NodeFriends.

## Suite et périmètre non décidé

Vérifier en staging les parcours e-mail/mot de passe et Discord. Ne pas traiter la clôture de la décision comme une preuve de fonctionnement ou une autorisation de changer la production. Les décisions d’admission et de fermeture NodeFriends sont précisées dans [ADR-019](../adrs/adr-019-fermeture-et-beta.md), sans changer le compte commun.

## Vérification de clôture

- [x] Choix de Nicolas consigné.
- [x] Portée et limites publiées dans les ADR.

[ADR-010](../adrs/adr-010-identite-et-sso.md) · [Raccordement T-16.02](t-16-02-definir-et-raccorder-le-parcours-dacces-retenu.md) · [Recette T-16.03](t-16-03-couvrir-deconnexion-expiration-et-reprise-dacces.md)

## Fonctionnalités concernées

- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [F-17 · Cycle de vie du compte](../fonctionnalites/f-17-cycle-de-vie-compte.md)
