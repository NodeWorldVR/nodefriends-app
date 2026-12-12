# EX-24 · Recherche et découverte

[Sommaire](README.md) · [SPEC-24](../../specs/spec-24-recherche-et-decouverte.md) · [Cas de test](../cas-de-test/ct-24-recherche-et-decouverte.md)

## Exigences fonctionnelles

Le registre conserve les identifiants EF existants. La spécification et, le cas échéant, l’arbitrage cité dans celle-ci restent les références.

| ID | Statut repris de la source | Exigence | Cas reliés |
| --- | --- | --- | --- |
| EF-24.1 | Confirmé | L’en-tête PC présente « Rechercher des amis, des groupes, des publications… » ; l’en-tête mobile prévoit un accès par la loupe. | [CT-24.1](../cas-de-test/ct-24-recherche-et-decouverte.md#ct-24-1) |
| EF-24.2 | Confirmé | Les maquettes distinguent recherche de personnes, recherche dans ses amis, recherche de groupe et recherche de conversation. | [CT-24.2](../cas-de-test/ct-24-recherche-et-decouverte.md#ct-24-2) |
| EF-24.3 | Confirmé pour le MVP | La recherche globale distingue les résultats par type. Chaque résultat ouvre l’écran correspondant s’il reste accessible ; les recherches locales restent bornées à leur liste d’origine. | [CT-24.1](../cas-de-test/ct-24-recherche-et-decouverte.md#ct-24-1), [CT-24.2](../cas-de-test/ct-24-recherche-et-decouverte.md#ct-24-2) |
| EF-24.4 | Confirmé pour le MVP | Exclure les objets non accessibles et leurs extraits, y compris si un réglage change pendant la recherche. Les messages privés ne figurent pas dans la recherche globale. | [CT-24.3](../cas-de-test/ct-24-recherche-et-decouverte.md#ct-24-3), [CT-24.4](../cas-de-test/ct-24-recherche-et-decouverte.md#ct-24-4) |
| EF-24.5 | Confirmé pour le MVP | Distinguer recherche vide, en cours, sans résultat et échec. Conserver la saisie lors d’une erreur récupérable. | [CT-24.5](../cas-de-test/ct-24-recherche-et-decouverte.md#ct-24-5) |
| EF-24.6 | Après MVP / proposition | Suggestions, tendances et classement personnalisé restent des enrichissements à discuter, non des engagements. | Pas de lien CA établi ; voir le registre des écarts et les cas du domaine |
| EF-24.7 | Confirmé | La découvrabilité des groupes privés permet de montrer le groupe, pas ses publications à un non-membre. La lecture anonyme d’un post Public par lien n’implique aucune décision d’indexation. | Pas de lien CA établi ; voir le registre des écarts et les cas du domaine |
| EF-24.8 | Confirmé | Recherche partielle sans accents ni casse, tri par nom ou date, extrait de post accessible. | [E2E-25](../e2e/e2e-25.md) |

## À préciser ou vérifier

Les questions ouvertes ne sont pas des exigences de livraison. [Voir les points à valider dans la spécification](../../specs/spec-24-recherche-et-decouverte.md#points-à-valider).
