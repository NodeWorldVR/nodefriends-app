# CT-24 · Recherche et découverte

[Sommaire](README.md) · [Exigences](../exigences/ex-24-recherche-et-decouverte.md) · [Critères de la spec](../../specs/spec-24-recherche-et-decouverte.md#critères-dacceptation)

**État : non exécuté.** Les propositions, conditions de staging et cas après MVP ne sont pas des feux verts implicites pour la livraison.

## CT-24-1

- **Références :** CA-24.1 · EF-24.1, EF-24.3.
- **Portée :** Mixte : lire les conditions de la spec et de l’ADR.
- **Préconditions :** Préparer : un résultat accessible de chaque type.
- **Action :** Exécuter : une recherche globale correspond.
- **Attendu :** chaque type est identifiable dans les résultats.
- **Résultat réel :** [recette locale PostgreSQL et NodeWorld simulé](../e2e/e2e-25.md) ; pas de staging.

## CT-24-2

- **Références :** CA-24.2 · EF-24.2, EF-24.3.
- **Portée :** Mixte : lire les conditions de la spec et de l’ADR.
- **Préconditions :** Préparer : une personne homonyme mais non amie.
- **Action :** Exécuter : on cherche dans **Mes amis**.
- **Attendu :** elle n’apparaît pas dans la liste.
- **Résultat réel :** [recette locale PostgreSQL et NodeWorld simulé](../e2e/e2e-25.md) ; pas de staging.

## CT-24-3

- **Références :** CA-24.3 · EF-24.4.
- **Portée :** Confirmé pour le MVP.
- **Préconditions :** Préparer : un post hors audience.
- **Action :** Exécuter : la requête contient son texte exact.
- **Attendu :** aucun titre, extrait ou compte ne trahit son existence.
- **Résultat réel :** [recette locale PostgreSQL et NodeWorld simulé](../e2e/e2e-25.md) ; pas de staging.

## CT-24-4

- **Références :** CA-24.4 · EF-24.4.
- **Portée :** Confirmé pour le MVP.
- **Préconditions :** Préparer : un résultat dont l’accès vient d’être retiré.
- **Action :** Exécuter : on l’ouvre.
- **Attendu :** son contenu n’est pas affiché.
- **Résultat réel :** [recette locale PostgreSQL et NodeWorld simulé](../e2e/e2e-25.md) ; pas de staging.

## CT-24-5

- **Références :** CA-24.5 · EF-24.5.
- **Portée :** Confirmé pour le MVP.
- **Préconditions :** Préparer : un échec.
- **Action :** Exécuter : la recherche cesse de charger.
- **Attendu :** la requête reste disponible pour réessayer.
- **Résultat réel :** [recette locale PostgreSQL et NodeWorld simulé](../e2e/e2e-25.md) ; pas de staging.
