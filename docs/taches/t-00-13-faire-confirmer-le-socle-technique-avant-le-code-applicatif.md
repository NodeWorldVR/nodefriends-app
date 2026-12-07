# T-00.13 — Faire confirmer le socle technique avant le code applicatif
 
- **Type :** Décision
- **État :** Validée le 7 décembre 2026
- **Source :** [Registre des arbitrages](../produit/arbitrages.md) · [ADR existants](../adrs/README.md)

## Question

Quels choix techniques Nicolas souhaite-t-il arrêter pour le front, le back, la base et l’hébergement du premier lot ?

## Décision validée

React Router v8 Framework Mode avec SSR, TypeScript et Node.js avec métier dans le même serveur, PostgreSQL et Prisma, image Docker portable, fichiers en stockage compatible S3 et métadonnées en base. Pas de dépendance à Vercel.

## Suite et périmètre non décidé

Hébergeur, fournisseur de stockage, versions exactes, licence et paramètres d’exploitation restent à décider. Le périmètre d’identité est consigné séparément sous T-00.02.

## Vérification de clôture

- [x] Choix de Nicolas consigné.
- [x] Portée et limites publiées dans les ADR.

[ADR-011 à ADR-014](../adrs/README.md)

## Fonctionnalités concernées

- Chantiers nécessitant du code applicatif. Les prototypes visuels n’en dépendent pas.
