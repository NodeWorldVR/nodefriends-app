# ADR-012 · PostgreSQL et Prisma

- **Statut :** Validé
- **Date :** 2026-12-07

## Contexte

Les relations de comptes, amis, groupes, publications et droits demandent une base relationnelle. Le serveur retenu est TypeScript sous Node.js.

## Décision

Utiliser PostgreSQL comme base relationnelle et Prisma pour l’accès aux données et les migrations du schéma NodeFriends. Les métadonnées des médias sont dans PostgreSQL ; les octets sont hors base conformément à l’ADR-014. NodeFriends dispose de sa propre base PostgreSQL, séparée de `nodeworldvr-api`. Elle prolonge le modèle NodeWorld pour les données propres à NodeFriends, sans dupliquer les comptes, les champs de profil ou la base API. Le schéma NodeWorld reste une référence en lecture seule. Les sessions NodeFriends utilisent une référence UUID au compte NodeWorld, sans clé étrangère inter-base.

## Diagramme

```mermaid
flowchart LR
  N["Modules métier NodeFriends"] --> P["Prisma"]
  P --> D["PostgreSQL dédié NodeFriends"]
  N -.-> W["Compte NodeWorld VR · référence externe"]
  M["Migrations Prisma"] --> D
```

## Alternatives étudiées

MariaDB/MySQL, Drizzle et le SQL direct sans ORM ont été proposés mais ne sont pas retenus.

## Conséquences et validation

Les migrations Prisma du schéma NodeFriends ont été appliquées sur un PostgreSQL local vierge pour la [recette automatisée](../produit/recette-mvp-local.md). L’infrastructure réelle reste à valider. Les migrations ne touchent pas aux comptes ni à la configuration d’identité de NodeWorld VR.

## Points ouverts

Versions exactes, schéma, rôles, sauvegardes et infrastructure PostgreSQL.

## Références

- [ADR-010 · Identité et SSO](adr-010-identite-et-sso.md)
- [ADR-014 · Stockage des médias](adr-014-stockage-des-medias.md)
