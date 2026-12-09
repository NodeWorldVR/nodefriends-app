# F-08 — Groupes

- **Lot indicatif :** Groupes ouverts et privés au MVP
- **État :** Création, annuaire, adhésion directe et demandes privées vérifiés en local. Invitations nominatives et par lien également vérifiées ; publication et réception des posts dans les modes du fil intégrées ; interactions à préciser.
- **Source de vérité :** [SPEC-08 · Groupes](../specs/spec-08-groupes.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Voir ses groupes, en découvrir et identifier les invitations en attente.

## Acteurs et contexte

- Membre connecté.

## Périmètre fonctionnel et niveau de validation

- **EF-08.1** — Afficher « Mes groupes » et « Découvrir », la recherche de groupe et une entrée pour les invitations.
- **EF-08.2** — L’écran montre un raccourci de création ; les détails de création, de gestion et d’adhésion ne sont pas encore maquettés.

> **Arbitrage produit validé.** MVP : groupe ouvert à adhésion directe ou groupe privé sur demande ou invitation. Un groupe privé est découvrable sans exposer ses posts ; seuls les membres publient et les responsables gèrent les admissions.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

- **Création.** **Confirmé.** Tout membre admis à la bêta peut créer un groupe et en devient responsable. Le nom et le type Ouvert/Privé sont obligatoires. La description et la couverture sont facultatives. En l’absence de couverture, afficher l’image neutre.
- **Groupes ouverts.** **Confirmé.** Les publications d’un groupe ouvert sont lisibles par tous les membres NodeFriends connectés, même sans adhésion. Un visiteur déconnecté n’y a pas accès. Il faut être membre du groupe pour y publier et retrouver ses posts dans son fil.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-08.01](../taches/t-08-01-afficher-mes-groupes-et-decouvrir-comme-vues-distinctes.md) | Afficher Mes groupes et Découvrir comme vues distinctes | Cadrage et réalisation |
| [T-08.02](../taches/t-08-02-integrer-la-recherche-et-la-liste-des-invitations.md) | Intégrer la recherche et la liste des invitations | Réalisation / intégration |
| [T-08.03](../taches/t-08-03-presenter-lentree-de-creation-sans-presumer-des-droits.md) | Présenter l’entrée de création sans présumer des droits | Recette / consolidation |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- [F-20 · Droits et audiences des contenus](f-20-droits-et-audiences.md)
- [F-26 · Groupes, adhésion et rôles](f-26-groupes-adhesion-et-roles.md)

**Décisions liées :** [A-07](../taches/t-00-07-faire-valider-a-07-comment-entre-t-on-dans-un-groupe.md)

- Détail et champs de création, rôles fins, expérience d’invitation et lecture anonyme des posts des groupes ouverts.

## Validation de la fonctionnalité

- [ ] **CA-08.1** — Les deux vues Groupes sont distinctes et ne deviennent pas des onglets du Fil d’actualité.
- [ ] **CA-08.2** — Les invitations sont distinguées de la liste des groupes.

**Recette des arbitrages validés (complément de cette vue) :**

- [ ] Un membre peut adhérer directement à un groupe ouvert ; un groupe privé découvrable demande une admission ou une invitation et ne montre pas ses posts aux non-membres.

## Maquettes et références

- [Groupes PC](../maquettes/NodeFriends-groupes-pc-menu-pleine-hauteur.webp)
- [ADR-018](../adrs/adr-018-groupes-et-moderation.md)
