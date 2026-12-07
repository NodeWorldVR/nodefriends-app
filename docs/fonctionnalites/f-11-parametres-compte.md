# F-11 — Paramètres : Compte

- **Lot indicatif :** MVP public proposé ; sous-options à arbitrer
- **État :** Non commencé dans le projet documentaire ; décisions non confirmées à traiter séparément.
- **Source de vérité :** [SPEC-11 · Paramètres : Compte](../specs/spec-11-parametres-compte.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Rassembler les informations et actions relatives au compte.

## Acteurs et contexte

- Membre connecté.

## Périmètre fonctionnel et niveau de validation

- **EF-11.1** — La maquette montre l’adresse e-mail, le nom d’utilisateur, le mot de passe, l’authentification à deux facteurs et les sessions actives.
- **EF-11.2** — Le téléchargement des données et la suppression du compte apparaissent dans une section distincte. La suppression est présentée comme définitive.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-11.01](../taches/t-11-01-afficher-les-informations-et-actions-relatives-au-compte.md) | Afficher les informations et actions relatives au compte | Cadrage et réalisation |
| [T-11.02](../taches/t-11-02-integrer-les-points-dentree-de-securite-autorises.md) | Intégrer les points d’entrée de sécurité autorisés | Réalisation / intégration |
| [T-11.03](../taches/t-11-03-relier-export-et-suppression-a-leurs-parcours-distincts.md) | Relier export et suppression à leurs parcours distincts | Recette / consolidation |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- [F-17 · Cycle de vie du compte](f-17-cycle-de-vie-compte.md)
- [F-33 · Données personnelles et portabilité](f-33-donnees-et-portabilite.md)

**Décisions liées :** [A-02](../taches/t-00-02-faire-valider-a-02-quels-comptes-servent-a-se-connecter.md), [A-09](../taches/t-00-09-faire-valider-a-09-quelles-consequences-apres-fermeture-de-compte.md)

- Type d’authentification, gestion des sessions, options du second facteur, modalités d’export et de suppression.

## Validation de la fonctionnalité

- [ ] **CA-11.1** — Le mot de passe n’est pas affiché en clair.
- [ ] **CA-11.2** — La suppression n’est pas déclenchée par la seule ouverture de Compte ; la conséquence définitive est indiquée.

## Maquettes et références

- [Paramètres Compte](../maquettes/NodeFriends-parametres-compte.webp)
