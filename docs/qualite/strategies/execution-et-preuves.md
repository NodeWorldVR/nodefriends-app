# Stratégie · Exécution, preuve et tri des résultats

[Sommaire](README.md) · [Cas de test](../cas-de-test/README.md)

## Distinguer plan et exécution

- **Non exécuté** : scénario rédigé, aucune observation sur le produit.
- **Réussi** : résultats attendus observés dans la version et l’environnement nommés.
- **Échec** : écart observable entre résultat attendu et réel ; joindre une reproduction défensive sur données de test.
- **Bloqué** : prérequis, staging, outil ou décision manquants ; nommer le blocage.
- **Hors lot** : fonctionnalité ou proposition volontairement non incluse ; indiquer la référence du périmètre.
- **Instable** : résultats divergents avec les mêmes données. Conserver le premier échec ; un succès au second essai ne l’efface pas.

## Fiche de résultat

| Champ | À renseigner |
| --- | --- |
| Cas, critères et ticket | ID CT ou E2E, éventuellement CA/ADR |
| Version et date | Commit, environnement, date et lot |
| Acteurs et corpus | Pseudonymes fictifs, version de données et état initial |
| Conditions | Format d’écran, navigateur et appareil, permissions ; preuve simulée ou réelle |
| Attendu et observé | Étape en cause, résultat visible et état conservé après actualisation |
| Verdict et preuve | Résultat et lien vers une capture expurgée ou un extrait non sensible |

## Rejouer utilement

Privilégier des cas isolés, des états observables et des contrôles sur l’élément effectivement affiché, plutôt qu’une attente arbitraire. En cas d’écart, isoler la règle au niveau le plus bas qui la reproduit puis conserver un scénario E2E s’il existe un risque d’intégration. Rejouer d’abord le cas concerné et la non-régression directe. Maintenir les identifiants ; modifier les attentes uniquement si la source produit a changé.
