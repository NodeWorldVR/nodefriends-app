# ADR-008 · Réserver le réglage Intelligence artificielle à l’IA locale

- **Statut :** Validé (périmètre et API)
- **Date :** 2026-12-07

## Contexte

Nicolas a demandé un réglage « Intelligence artificielle » dédié uniquement à l’IA locale pour les navigateurs et appareils compatibles. Il a désigné la Prompt API de Chrome pour cette intégration. Les maquettes compatible et non compatible ont été validées sans badge.

## Décision

Pas de réglage ni de téléchargement de modèle IA au lancement chronologique. Afficher « Intelligence artificielle » uniquement quand l’affinage local de la mise en avant est prêt dans Classique, Galerie et Shorts.

Utiliser la Prompt API de Chrome pour l’IA locale, sans traitement de secours côté serveur. Placer l’accordéon « Conditions de compatibilité » sous « Télécharger le modèle ». Le garder fermé par défaut si la fonction est disponible sur l’appareil, et ouvert par défaut si elle ne l’est pas. Dans le cas non compatible, le bouton est désactivé et l’utilisateur peut lire les contraintes. Dans aucun cas ne montrer de badge de compatibilité.

## Diagramme

```mermaid
flowchart TD
  S{"Affinage local prêt dans les trois modes"} -->|Non| H["Pas de réglage IA"]
  S -->|Oui| A["Intelligence artificielle"]
  A --> B{"Fonction locale compatible"}
  B -->|Oui| C["Téléchargement proposé si nécessaire"]
  C --> D["Conditions fermées par défaut"]
  B -->|Non| E["Téléchargement indisponible"]
  E --> F["Conditions ouvertes par défaut"]
```

## Alternatives étudiées

Le badge de compatibilité a été écarté par Nicolas. Un traitement distant ne respecterait pas le périmètre exclusivement local demandé.

## Conséquences et validation

Sur un appareil compatible, vérifier que les conditions restent accessibles sous le bouton et ne sont pas ouvertes d’emblée. Sur un appareil non compatible, vérifier que le bouton indisponible et les conditions ouvertes permettent de comprendre pourquoi. Reprendre les conditions à jour dans la [documentation officielle de la Prompt API](https://developer.chrome.com/docs/ai/prompt-api#review_the_hardware_requirements) avant de les afficher.

## Points ouverts

Le premier usage est désormais précisé dans l’[ADR-016](adr-016-fil-et-recommandations.md). Les libellés pendant le téléchargement ou après une erreur restent ouverts.

## Références

- [Spécification : Intelligence artificielle locale](../specs/spec-15-parametres-ia-locale.md)
