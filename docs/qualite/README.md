# Dossier qualité NodeFriends

[Documentation](../README.md) · [Spécifications](../specs/README.md) · [ADR](../adrs/README.md) · [Backlog](../taches/README.md)

Dossier de conception et de recette ; aucun test n’a été exécuté. Les spécifications et les ADR restent les sources des règles produit. L’[ADR-011](../adrs/adr-011-react-router-ssr-et-serveur.md) retient **Vitest** pour les tests unitaires et **Playwright** pour les E2E. Versions, configuration et exécution en CI restent ouvertes.

| Répertoire | Contenu |
| --- | --- |
| [Exigences](exigences/README.md) | 192 exigences EF des 42 spécifications, avec statut et liens vers les cas associés. |
| [Stratégies](strategies/README.md) | Niveaux de test, périmètres, données fictives, environnements et preuves. |
| [Cas de test](cas-de-test/README.md) | 202 cas tirés des critères CA, plus 9 cas approfondis. |
| [Scénarios E2E](e2e/README.md) | 24 parcours détaillés : lancement, intégrations staging et lots ultérieurs. |
| [Matrice de traçabilité](tracabilite.md) | Spécifications, cas, scénarios, tâches et écarts de couverture. |

## Lire la couverture

1. Trouver la fiche EX du domaine et identifier le statut et le lot de la règle.
2. Ouvrir les cas CT et leurs préconditions. Certains cas reprennent un critère d’observation succinct ; la spec fait foi pour le contexte.
3. Exécuter les E2E du périmètre réellement disponible, avec les acteurs, données et preuves indiqués. Une simulation n’est pas une preuve d’une intégration réelle.
4. Si un comportement reste à arbitrer, laisser le cas non exécuté ou à qualifier ; ne pas transformer une proposition en critère de livraison.

**Convention :** EF et CA restent ceux des spécifications. CT reprend le numéro du CA, avec des suffixes pour les cas transversaux ajoutés. E2E a ses propres identifiants stables. Un lien de couverture signifie « à vérifier », pas « testé ».
