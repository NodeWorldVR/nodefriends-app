# F-17 — Cycle de vie du compte

- **Lot indicatif :** MVP public proposé
- **État :** Non commencé dans le projet documentaire ; décisions non confirmées à traiter séparément.
- **Source de vérité :** [SPEC-17 · Cycle de vie du compte](../specs/spec-17-cycle-de-vie-compte.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Définir ce qu’un membre peut consulter ou changer au sujet de son compte et rendre explicites les conséquences visibles d’un changement d’état.

## Acteurs et contexte

- Membre connecté qui gère son propre compte depuis « Paramètres → Compte ».
- Personne hors session qui cherche à retrouver l’accès, ou ancien membre qui consulte une indication de fermeture. NodeWorld VR gère l’identification et la récupération du compte commun.
- Les modifications du profil visible par d’autres sont séparées de la gestion des informations privées du compte.

## Périmètre fonctionnel et niveau de validation

- **EF-17.1** — **Confirmé.** Les paramètres comportent une entrée « Compte » dans le sous-menu, sans seconde navigation latérale dédiée.
- **EF-17.2** — **Proposition MVP.** L’écran distingue les données de compte des données du profil et ne montre au membre que ses propres informations. Une édition décrit ce qui est modifié, indique le succès seulement après prise en compte et affiche les erreurs à côté de la donnée concernée.
- **EF-17.3** — **Proposition MVP.** Une action de fermeture, si retenue au MVP, affiche avant confirmation ce que deviennent l’accès, le profil et les contenus. Annuler la confirmation ne change ni l’accès ni les données.
- **EF-17.4** — **Bloqué par arbitrage.** Il faut décider si le compte peut être désactivé temporairement, supprimé ou réactivé ; qu’advient-il des publications, groupes, commentaires et messages ; et quels états doivent être visibles aux autres.
- **EF-17.5** — **Proposition après MVP.** Permettre une demande de copie des données avec suivi et résultat destiné exclusivement au membre concerné, si l’export n’est pas retenu au premier lot.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-17.01](../taches/t-17-01-definir-les-transitions-entre-etats-du-compte.md) | Définir les transitions entre états du compte | Cadrage fonctionnel |
| [T-17.02](../taches/t-17-02-relier-la-fermeture-aux-droits-dacces-et-a-ses-retours.md) | Relier la fermeture aux droits d’accès et à ses retours | Réalisation / intégration |
| [T-17.03](../taches/t-17-03-recetter-les-cas-dechec-et-le-sort-des-contenus-concernes.md) | Recetter les cas d’échec et le sort des contenus concernés | Recette |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- [F-16 · Inscription et accès](f-16-inscription-et-acces.md)
- [F-33 · Données personnelles et portabilité](f-33-donnees-et-portabilite.md)

**Décisions liées :** [A-02](../taches/t-00-02-faire-valider-a-02-quels-comptes-servent-a-se-connecter.md), [A-09](../taches/t-00-09-faire-valider-a-09-quelles-consequences-apres-fermeture-de-compte.md)

- Quels champs précis peuvent être changés, et quand une nouvelle vérification d’identité est-elle demandée ?
- Faut-il proposer désactivation, fermeture ou les deux au MVP ? Que voit autrui et comment conserver ou retirer les contenus liés au compte ?
- Les membres peuvent-ils demander une copie de leurs données dès le MVP ? Quel contenu inclure ?

Le compte commun est géré par NodeWorld VR. Ne pas assimiler la fermeture d’un accès NodeFriends à la suppression du compte commun ; ce périmètre reste à arbitrer avant tout développement de fermeture.

## Validation de la fonctionnalité

- [ ] **CA-17.1** — Étant donné les paramètres ouverts, quand le membre choisit « Compte », alors le même shell et son sous-menu intégré restent visibles.
- [ ] **CA-17.2** — Étant donné un champ de compte modifiable, quand le membre enregistre une valeur acceptée puis rouvre l’écran, alors cette valeur est affichée.
- [ ] **CA-17.3** — Étant donné un champ de compte modifiable, quand le membre saisit une valeur refusée, alors l’écran décrit le problème et n’indique pas de succès.
- [ ] **CA-17.4** — Étant donné une fermeture disponible, quand le membre annule après lecture des conséquences, alors le compte reste dans l’état initial.
- [ ] **CA-17.5** — Étant donné un export terminé, quand un autre membre tente d’accéder au résultat, alors celui-ci ne lui est pas présenté.

## Maquettes et références

- [Index des 22 maquettes](../maquettes/README.md)
