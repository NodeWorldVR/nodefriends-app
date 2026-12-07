# SPEC-17 · Cycle de vie du compte

> Périmètre : entrée « Compte » **confirmée** ; gestion courante **proposée pour le MVP** ; maintien, fermeture et conservation à arbitrer.

## Objectif

Définir ce qu’un membre peut consulter ou changer au sujet de son compte et rendre explicites les conséquences visibles d’un changement d’état.

## Acteurs et préconditions

- Membre connecté qui gère son propre compte depuis « Paramètres → Compte ».
- Personne hors session qui cherche à retrouver l’accès, ou ancien membre qui consulte une indication de fermeture. NodeWorld VR gère l’identification et la récupération du compte commun.
- Les modifications du profil visible par d’autres sont séparées de la gestion des informations privées du compte.

## Exigences fonctionnelles

| ID | Niveau | Comportement observable |
| --- | --- | --- |
| EF-17.1 | Confirmé | Les paramètres comportent une entrée « Compte » dans le sous-menu, sans seconde navigation latérale dédiée. |
| EF-17.2 | Proposition MVP | L’écran distingue les données de compte des données du profil et ne montre au membre que ses propres informations. Une édition décrit ce qui est modifié, indique le succès seulement après prise en compte et affiche les erreurs à côté de la donnée concernée. |
| EF-17.3 | Proposition MVP | Une action de fermeture, si retenue au MVP, affiche avant confirmation ce que deviennent l’accès, le profil et les contenus. Annuler la confirmation ne change ni l’accès ni les données. |
| EF-17.4 | Bloqué par arbitrage | Il faut décider si le compte peut être désactivé temporairement, supprimé ou réactivé ; qu’advient-il des publications, groupes, commentaires et messages ; et quels états doivent être visibles aux autres. |
| EF-17.5 | Proposition après MVP | Permettre une demande de copie des données avec suivi et résultat destiné exclusivement au membre concerné, si l’export n’est pas retenu au premier lot. |

## Parcours principaux

1. **Consulter** : ouvrir les paramètres et choisir « Compte ». Les champs du compte ne se mélangent pas aux informations destinées au profil.
2. **Modifier** : ouvrir l’édition d’un champ autorisé, saisir sa valeur et enregistrer. L’indication de confirmation reflète la valeur réellement prise en compte ; en cas d’erreur, revenir au formulaire avec un message.
3. **Demander une fermeture** : si cette action entre dans le périmètre, lire ses conséquences puis confirmer ou annuler. Ne pas donner un compte comme fermé pendant un délai ou un traitement non terminé.

## États et cas limites

| État conceptuel | Comportement proposé ou à arbitrer |
| --- | --- |
| Actif | Accès selon la session et les droits en vigueur. |
| Désactivé | État non décidé ; arbitrer visibilité et reprise de compte. Ne pas confondre avec une déconnexion. |
| Fermeture demandée | État non décidé ; si un délai existe, préciser l’accès et l’annulation pendant le délai. |
| Fermé | État non décidé ; préciser l’accès, l’affichage du profil et le devenir de chaque catégorie de contenu. |
| Édition refusée ou interrompue | Ne pas substituer une valeur non enregistrée à la valeur de référence. |

## Critères d’acceptation

- **CA-17.1 [EF-17.1, confirmé]** Étant donné les paramètres ouverts, quand le membre choisit « Compte », alors le même shell et son sous-menu intégré restent visibles.
- **CA-17.2 [EF-17.2, proposition MVP]** Étant donné un champ de compte modifiable, quand le membre enregistre une valeur acceptée puis rouvre l’écran, alors cette valeur est affichée.
- **CA-17.3 [EF-17.2, proposition MVP]** Étant donné un champ de compte modifiable, quand le membre saisit une valeur refusée, alors l’écran décrit le problème et n’indique pas de succès.
- **CA-17.4 [EF-17.3, conditionnel]** Étant donné une fermeture disponible, quand le membre annule après lecture des conséquences, alors le compte reste dans l’état initial.
- **CA-17.5 [EF-17.5, proposition après MVP]** Étant donné un export terminé, quand un autre membre tente d’accéder au résultat, alors celui-ci ne lui est pas présenté.

## Points à valider

- Le compte commun est géré par NodeWorld VR. Ne pas assimiler la fermeture d’un accès NodeFriends à la suppression du compte commun ; ce périmètre reste à arbitrer avant tout développement de fermeture.

- Quels champs précis peuvent être changés, et quand une nouvelle vérification d’identité est-elle demandée ?
- Faut-il proposer désactivation, fermeture ou les deux au MVP ? Que voit autrui et comment conserver ou retirer les contenus liés au compte ?
- Les membres peuvent-ils demander une copie de leurs données dès le MVP ? Quel contenu inclure ?

## Références

- Maquette « Paramètres → Compte » approuvée.
- [Inscription et accès](spec-16-inscription-et-acces.md) · [Profils publics](spec-18-profils-publics.md).
