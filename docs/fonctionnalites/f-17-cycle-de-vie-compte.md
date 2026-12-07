# F-17 — Cycle de vie du compte

- **Lot indicatif :** MVP : export et fermeture NodeFriends validés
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
- **EF-17.3** — **Confirmé.** La fermeture retire le profil, les posts et les commentaires de l’affichage et coupe l’accès NodeFriends. Elle devient définitive après 30 jours sans annulation.
- **EF-17.4** — **Confirmé.** Le compte NodeWorld VR et l’historique Messenger partagé ne sont pas supprimés. Les effets sur les rôles de groupe et la rétention sont ouverts.
- **EF-17.5** — **Confirmé.** Un export des données NodeFriends est disponible avant fermeture ; format, périmètre exact et modalités de remise restent à préciser.

> **Arbitrage produit validé.** Export NodeFriends avant fermeture ; fermeture de l’accès NodeFriends, retrait de l’affichage du profil, posts et commentaires, fenêtre de 30 jours pour annuler avant caractère définitif. Compte NodeWorld VR et historique Messenger inchangés.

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

- Champs modifiables et éventuelle revalidation, modalités d’annulation avant 30 jours, périmètre et format d’export, conservation et effets sur la gouvernance des groupes.

## Validation de la fonctionnalité

- [ ] **CA-17.1** — Étant donné les paramètres ouverts, quand le membre choisit « Compte », alors le même shell et son sous-menu intégré restent visibles.
- [ ] **CA-17.2** — Étant donné un champ de compte modifiable, quand le membre enregistre une valeur acceptée puis rouvre l’écran, alors cette valeur est affichée.
- [ ] **CA-17.3** — Étant donné un champ de compte modifiable, quand le membre saisit une valeur refusée, alors l’écran décrit le problème et n’indique pas de succès.
- [ ] **CA-17.4** — Étant donné une fermeture disponible, quand le membre annule après lecture des conséquences, alors le compte reste dans l’état initial.
- [ ] **CA-17.5** — Étant donné un export terminé, quand un autre membre tente d’accéder au résultat, alors celui-ci ne lui est pas présenté.

**Recette des arbitrages validés (complément de cette vue) :**

- [ ] Après fermeture, l’accès NodeFriends est coupé et profil, posts et commentaires retirés de l’affichage. La fermeture peut être annulée dans les 30 jours sans modifier le compte VR ni l’historique Messenger.

## Maquettes et références

- [Index des 22 maquettes](../maquettes/README.md)
- [ADR-019](../adrs/adr-019-fermeture-et-beta.md)
