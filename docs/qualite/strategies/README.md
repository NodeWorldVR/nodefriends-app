# Stratégies de test

[Dossier qualité](../README.md) · [Recette transversale existante](../../produit/recette-transversale.md)

L’[ADR-011](../../adrs/adr-011-react-router-ssr-et-serveur.md) retient **Vitest** pour les tests unitaires et **Playwright** pour les E2E. Ces stratégies n’imposent pas de version ni d’organisation des suites. Les périmètres et environnements sont proposés pour exécution une fois le produit disponible.

| Stratégie | Question à traiter |
| --- | --- |
| [Niveaux et risques](niveaux-et-risques.md) | Où tester une règle et quelles pannes ou régressions rechercher ? |
| [Environnements et données](environnements-et-donnees.md) | Qu’est-ce qu’une simulation prouve, et où obtenir une preuve réelle ? |
| [Lots et passage en recette](lots-et-recette.md) | Quels parcours retenir pour la bêta, le MVP et les lots suivants ? |
| [Exécution, preuve et tri des résultats](execution-et-preuves.md) | Comment rendre la recette répétable et organiser les écarts ? |
