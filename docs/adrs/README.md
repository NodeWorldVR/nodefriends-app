# Décisions d’architecture (ADR)

[Documentation](../README.md) · [Racine du projet](https://github.com/NodeWorldVR/nodefriends-app/tree/implementation/nodefriends)

Ce registre consigne uniquement des décisions explicites. Une validation d’interface n’impose aucune technologie. Les identifiants sont stables et n’ont pas à être consécutifs. Chaque ADR contient le statut, la date, le contexte, la décision, un diagramme Mermaid, les alternatives étudiées, les conséquences, les points ouverts et les références.

| Identifiant | Décision validée | Périmètre |
| --- | --- | --- |
| ADR-002 | [Navigation PC et mobile](adr-002-navigation-responsive.md) | Interface |
| ADR-003 | [Modes du fil d’actualité](adr-003-modes-fil.md) | Interface |
| ADR-008 | [IA locale et Prompt API](adr-008-ia-locale-prompt-api.md) | Fonctionnalité et API |
| ADR-009 | [Objectif libre et open source](adr-009-distribution-open-source.md) | Distribution |
| ADR-010 | [Compte NodeWorld VR et SSO](adr-010-identite-et-sso.md) | Identité ; validation en staging requise |
| ADR-011 | [React Router SSR et serveur unique](adr-011-react-router-ssr-et-serveur.md) | Application et outillage de test (Vitest, Playwright) |
| ADR-012 | [PostgreSQL et Prisma](adr-012-postgresql-et-prisma.md) | Données |
| ADR-013 | [Déploiement Docker portable](adr-013-deploiement-docker.md) | Déploiement |
| ADR-014 | [Stockage média compatible S3](adr-014-stockage-des-medias.md) | Médias |

### Arbitrages produit du 7 décembre 2026

| Identifiant | Décision | Statut |
| --- | --- | --- |
| ADR-015 | [Lecture publique et audience par défaut](adr-015-publication-et-visibilite.md) | Validé |
| ADR-016 | [Fil et recommandations](adr-016-fil-et-recommandations.md) | Validé ; personnalisation après lancement |
| ADR-017 | [Messenger partagé et blocage](adr-017-messagerie-partagee-et-blocage.md) | Validé ; intégration à tester en staging |
| ADR-018 | [Groupes et modération humaine](adr-018-groupes-et-moderation.md) | Validé |
| ADR-019 | [Fermeture de profil et ouverture bêta](adr-019-fermeture-et-beta.md) | Validé |
| ADR-020 | [Médias du MVP](adr-020-medias-du-mvp.md) | Familles, formats et limites validés |
| ADR-021 | [Recherche globale et contrôle des accès](adr-021-recherche-globale.md) | Validé pour le MVP |
| ADR-022 | [Préférences d’apparence synchronisées](adr-022-apparence-synchronisee.md) | Validé pour le MVP |
| ADR-023 | [Reprise de rédaction après expiration](adr-023-reprise-de-redaction-apres-expiration.md) | Validé pour le MVP |
| ADR-024 | [Alternatives des médias et pistes WebVTT](adr-024-alternatives-des-medias.md) | Validé pour le MVP |

Le fournisseur S3, l’hébergeur, les versions exactes des dépendances autres que la majeure React Router, la licence précise et les arbitrages produit non traités restent ouverts.
