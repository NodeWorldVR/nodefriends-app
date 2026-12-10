# T-16.04 — Lancer et recetter la démo locale des deux fronts

- **Fonctionnalité :** [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- **Type :** Outil de recette locale
- **Lot indicatif :** Démo du MVP
- **État :** Terminé ; vérifié localement avec services simulés
- **Références :** [SPEC-16](../specs/spec-16-inscription-et-acces.md) · [Guide de lancement](../demo-nodeworld.md) · [Sommaire des tâches](README.md)

## Objectif

Essayer les parcours NodeFriends avec trois comptes fictifs, dont un administrateur, et utiliser le formulaire réel du front NodeWorld sans accéder aux services réels.

## Périmètre et travail

- Lancer la démo rapide avec profils, droits, relations et Messenger simulés et données NodeFriends dans une base de démo locale dédiée.
- Lorsque le checkout du front NodeWorld est fourni, compiler une copie temporaire, connecter son formulaire au mock local, puis laisser NodeFriends traiter le retour OIDC.
- Documenter le lancement, les comptes et les limites dans `docs/`. Ce lanceur ne fait pas partie du serveur de production.

## Dépendances et décisions

- [T-16.02 · Parcours d’accès](./t-16-02-definir-et-raccorder-le-parcours-dacces-retenu.md)
- [ADR-010 · Identité et SSO](../adrs/adr-010-identite-et-sso.md)

## Vérification

- [x] Vérifier les trois comptes, les droits d’Alice, une demande d’amitié et un message simulé reçu en direct.
- [x] Depuis NodeFriends, ouvrir le vrai formulaire NodeWorld, refuser un mauvais mot de passe fictif et accepter le bon.
- [x] Reprendre un lien autorisé ; renvoyer vers le fil si le compte ne peut pas lire le contenu.
- [x] Reconnecter NodeFriends sans ressaisie avec une session NodeWorld locale ouverte et refuser le rejeu du retour OIDC.
- [x] Ne solliciter aucun service réel durant les scénarios vérifiés.

Preuves : [scénarios Playwright](../../tests/e2e-db/demo-nodeworld.spec.ts) · [commit de la démo avec les deux fronts](https://github.com/NodeWorldVR/nodefriends-app/commit/96ba1579d7eba110fd6f247d951f4ae452506ccd). Le SSO réel e-mail/Discord et la recette de staging restent dans T-16.02 et T-16.03.

## Livrable attendu

Lanceur démo documenté, utilisable sur un poste local avec des comptes fictifs et une base dédiée.
