# Stratégie · Lots et passage en recette

[Sommaire](README.md) · [MVP](../../produit/mvp.md) · [E2E](../e2e/README.md)

Les sélections ci-dessous sont une proposition de passage en recette, pas de nouveaux engagements de livraison. Se référer aux ADR lorsque le backlog conserve des lots indicatifs.

| Lot | Vérifications prioritaires | Cas à isoler |
| --- | --- | --- |
| Bêta sur invitation | E2E-01 à 05 selon ce qui est prêt, accès invité même avec VR en attente, ouverture PC et mobile de la navigation et premiers écrans | Ne pas transformer une validation VR en invitation NodeFriends ; signaler un éventuel refus Messenger chez un compte en attente, sans modifier la règle VR |
| MVP chronologique | E2E-06 à 17 et E2E-24 selon règles confirmées ; médias et droits, groupes, modération, fermeture, aucun réglage IA | E2E-18/19/20/23 sont à qualifier selon les interfaces et comportements réellement approuvés |
| Après le lancement | E2E-21 quand il y a assez de données ; E2E-22 quand l’affinage IA local est prêt dans les trois modes | Pas d’exigence de compatibilité IA ni de téléchargement pour le lancement |

## Entrée proposée

- Version de code et lot identifiés, données synthétiques préparées, moyens de preuve prêts. Tenir à jour les CA concernés et documenter les arbitrages nécessaires.
- En staging, joindre les résultats e-mail et Discord séparément. Préparer les deux clients Messenger et identifier API et WebSocket dans les preuves.
- Ne pas bloquer la préparation de composants isolés sur l’absence de staging ; ne pas utiliser leurs résultats pour valider un contrat réel.

## Sortie proposée

- Indiquer les cas passés, les anomalies, les dépendances bloquées et les cas hors lot, sans bilan « tout passe » qui omette une intégration obligatoire non jouée.
- Escalader toute fuite privée, contournement de droit, suppression involontaire ou perte d’historique avant une ouverture. Un résultat critique non établi n’est pas assimilé à un succès.
- Pour chaque proposition non arbitrée, indiquer ce qui manque et le ticket ou l’ADR à mettre à jour. Pas de pourcentage de couverture, budget de performance ou SLA imposé sans validation.
