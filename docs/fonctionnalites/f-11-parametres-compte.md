# F-11 — Paramètres : Compte

- **Lot indicatif :** MVP : export et fermeture validés ; sous-options à arbitrer
- **État :** Non commencé dans le projet documentaire ; décisions non confirmées à traiter séparément.
- **Source de vérité :** [SPEC-11 · Paramètres : Compte](../specs/spec-11-parametres-compte.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Rassembler les informations et actions relatives au compte.

## Acteurs et contexte

- Membre connecté.

## Périmètre fonctionnel et niveau de validation

- **EF-11.1** — La maquette montre l’adresse e-mail, le nom d’utilisateur, le mot de passe, l’authentification à deux facteurs et les sessions actives.
- **EF-11.2** — **Confirmé.** Le chemin de fermeture est NodeFriends seulement, avec export préalable et 30 jours pour annuler. Le retrait des éléments de l’affichage précède le caractère définitif de la fermeture.

> **Arbitrage produit validé.** La fermeture porte uniquement sur NodeFriends : export avant fermeture, retrait de l’affichage du profil, des posts et commentaires et accès NodeFriends coupé. Annulation possible pendant 30 jours ; aucun effet sur le compte NodeWorld VR ni l’historique partagé Messenger.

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

- Modalités d’export et d’annulation, conservation et effacement physique, options des paramètres liés au compte commun.

## Validation de la fonctionnalité

- [ ] **CA-11.1** — Le mot de passe n’est pas affiché en clair.
- [ ] **CA-11.2** — La fermeture n’est pas déclenchée par la seule ouverture de Compte ; le moment où elle devient définitive après les 30 jours est indiqué.

**Recette des arbitrages validés (complément de cette vue) :**

- [ ] Une fermeture retire de l’affichage profil, posts et commentaires et bloque l’accès NodeFriends, mais laisse 30 jours pour annuler sans toucher au compte VR ni à l’historique Messenger.

## Maquettes et références

- [Paramètres Compte](../maquettes/NodeFriends-parametres-compte.webp)
- [ADR-019](../adrs/adr-019-fermeture-et-beta.md)
