# ADR-011 · React Router SSR et serveur applicatif unique

- **Statut :** Validé pour le MVP
- **Date :** 2026-12-07

## Contexte

NodeWorld VR utilise React et le projet doit conserver cet écosystème. NodeFriends demande un SSR sans dépendance à Vercel. Il faut une seule application à déployer pour le premier lot.

## Décision

React Router v8 en Framework Mode avec SSR, en TypeScript côté navigateur et serveur. Node.js 24 LTS exécute le SSR et la logique métier dans une seule application, organisée en modules ; pas d’API métier à déployer séparément au MVP. Pas de Next.js ni de dépendance à Vercel. Le choix du SSR ne définit pas l’accès anonyme aux publications.

**Tests automatisés :** utiliser **Vitest** pour les tests unitaires et **Playwright** pour les tests de bout en bout (E2E). Le choix des outils ne vaut pas exécution ni validation des parcours.

Le gestionnaire de paquets est npm ; le verrou de dépendances est `package-lock.json`.

## Diagramme

```mermaid
flowchart LR
  U["Navigateur React TypeScript"] --> N["Application Node.js"]
  N --> R["Routes React Router v8 et SSR"]
  R --> M["Modules métier TypeScript"]
  R --> U
  V["Vitest · tests unitaires"] -.-> M
  E["Playwright · tests E2E"] -.-> U
```

## Alternatives étudiées

Vue avec Nuxt ou Vite, l’ancien Remix v2, Remix 3 qui n’utilise pas React et un serveur d’API séparé ont été envisagés mais ne constituent pas le choix retenu.

## Conséquences et validation

Vérifier que l’application renvoie depuis le serveur une page HTML sur une route SSR, puis que sa navigation côté navigateur fonctionne. Le même déploiement contient le rendu et le métier ; ce ne sont pas deux services applicatifs. Vérifier séparément le contrôle d’accès sur les réponses SSR et les parcours connectés. Aucun écran n’est ici déclaré implémenté.

## Points ouverts

Politique de mise à jour des dépendances, configuration et exécution des tests en CI, organisation détaillée des modules, lot de première livraison et politique d’accès au contenu public.

## Références

- [Déploiement React Router](https://reactrouter.com/start/framework/deploying)
- [Cadrage du MVP](../produit/mvp.md)
- [Stratégies de test](../qualite/strategies/README.md)
