# F-12 — Paramètres : Confidentialité

- **Lot indicatif :** Socle bêta
- **État :** Non commencé dans le projet documentaire ; décisions non confirmées à traiter séparément.
- **Source de vérité :** [SPEC-12 · Paramètres : Confidentialité](../specs/spec-12-parametres-confidentialite.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Gérer qui peut voir le profil et interagir avec le membre.

## Acteurs et contexte

- Membre connecté.

## Périmètre fonctionnel et niveau de validation

- **EF-12.1** — La page distingue visibilité du profil, audience par défaut des publications, demandes d’amis, nouveaux messages et comptes bloqués.
- **EF-12.2** — L’audience proposée lors de la rédaction peut être changée pour une publication donnée. Les valeurs illustrées dans la maquette ne sont pas des réglages universels.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-12.01](../taches/t-12-01-presenter-les-options-de-visibilite-et-les-regles-de-contact.md) | Présenter les options de visibilité et les règles de contact | Cadrage et réalisation |
| [T-12.02](../taches/t-12-02-relier-laudience-par-defaut-au-compositeur-sans-la-modifier-a-la-publication.md) | Relier l’audience par défaut au compositeur sans la modifier à la publication | Réalisation / intégration |
| [T-12.03](../taches/t-12-03-integrer-lacces-aux-comptes-bloques.md) | Intégrer l’accès aux comptes bloqués | Recette / consolidation |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- [F-20 · Droits et audiences des contenus](f-20-droits-et-audiences.md)
- [F-21 · Blocage et masquage](f-21-blocage-et-masquage.md)

**Décisions liées :** [A-03](../taches/t-00-03-faire-valider-a-03-que-doit-faire-un-blocage.md), [A-06](../taches/t-00-06-faire-valider-a-06-qui-peut-ecrire-a-qui.md), [A-11](../taches/t-00-11-faire-valider-a-11-quelle-audience-par-defaut-et-quels-champs-de-profil.md)

- Liste des audiences possibles, valeurs initiales, effet rétroactif des changements et portée exacte du blocage.

## Validation de la fonctionnalité

- [ ] **CA-12.1** — L’audience choisie pour un post ne modifie pas automatiquement la préférence par défaut.
- [ ] **CA-12.2** — Les contrôles de visibilité s’appliquent aussi lorsque quelqu’un tente d’accéder à un contenu par lien direct.

## Maquettes et références

- [Paramètres Confidentialité](../maquettes/NodeFriends-parametres-confidentialite.webp)
