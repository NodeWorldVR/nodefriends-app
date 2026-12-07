# Décisions d’architecture (ADR)

[Documentation](../README.md) · [Racine du projet](../../README.md)

Ce registre consigne uniquement des décisions explicites. Une validation d’interface n’impose aucune technologie. Les identifiants sont stables et n’ont pas à être consécutifs. Chaque ADR contient le statut, la date, le contexte, la décision, un diagramme Mermaid, les alternatives étudiées, les conséquences, les points ouverts et les références.

| Identifiant | Décision validée | Périmètre |
| --- | --- | --- |
| ADR-002 | [Navigation PC et mobile](adr-002-navigation-responsive.md) | Interface |
| ADR-003 | [Modes du fil d’actualité](adr-003-modes-fil.md) | Interface |
| ADR-008 | [IA locale et Prompt API](adr-008-ia-locale-prompt-api.md) | Fonctionnalité et API |
| ADR-009 | [Objectif libre et open source](adr-009-distribution-open-source.md) | Distribution |
| ADR-010 | [Compte NodeWorld VR et SSO](adr-010-identite-et-sso.md) | Identité ; validation en staging requise |
| ADR-011 | [React Router SSR et serveur unique](adr-011-react-router-ssr-et-serveur.md) | Application |
| ADR-012 | [PostgreSQL et Prisma](adr-012-postgresql-et-prisma.md) | Données |
| ADR-013 | [Déploiement Docker portable](adr-013-deploiement-docker.md) | Déploiement |
| ADR-014 | [Stockage média compatible S3](adr-014-stockage-des-medias.md) | Médias |

Le fournisseur S3, l’hébergeur, les versions exactes des dépendances autres que la majeure React Router, la licence précise et les arbitrages produit non traités restent ouverts.
