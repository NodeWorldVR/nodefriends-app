# ADR-013 · Déploiement portable avec Docker

- **Statut :** Validé ; hébergeur non choisi
- **Date :** 2026-12-07

## Contexte

NodeFriends a besoin d’exécuter son serveur Node.js pour le SSR. Le choix du fournisseur ne doit pas devenir une dépendance du projet.

## Décision

Préparer un déploiement portable avec une image Docker pour le serveur Node.js. Aucun hébergeur, service de registre ni plateforme de production n’est imposé. Les dépendances PostgreSQL, Cognito et stockage compatible S3 ne sont pas présentées comme des processus embarqués dans le conteneur applicatif.

## Diagramme

```mermaid
flowchart LR
  H["Hôte compatible Docker"] --> C["Conteneur NodeFriends"]
  C --> P["PostgreSQL"]
  C --> S["Stockage compatible S3"]
  C --> I["Cognito NodeWorld VR"]
```

## Alternatives étudiées

Le choix immédiat d’un hébergeur, notamment Alwaysdata, a été écarté à ce stade.

## Conséquences et validation

Une fois le socle réalisé, un hôte compatible Docker doit pouvoir lancer le serveur NodeFriends avec ses paramètres de déploiement et répondre sur une route SSR sans compte Vercel. Le test ne doit pas nécessiter de modifier Cognito en production.

## Points ouverts

Hébergeur, TLS, infrastructure staging/production, supervision, sauvegardes et livraison automatisée.

## Références

- [ADR-011 · Serveur applicatif](adr-011-react-router-ssr-et-serveur.md)
- [Documentation de déploiement React Router](https://reactrouter.com/start/framework/deploying)
