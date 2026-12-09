# F-12 — Paramètres : Confidentialité

- **Lot indicatif :** Socle bêta
- **État :** Partiel : réglages du profil et de l’audience, ainsi que l’accès aux comptes bloqués, raccordés ; la présentation des règles de contact reste à cadrer.
- **Source de vérité :** [SPEC-12 · Paramètres : Confidentialité](../specs/spec-12-parametres-confidentialite.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Gérer qui peut voir le profil et interagir avec le membre.

## Acteurs et contexte

- Membre connecté.

## Périmètre fonctionnel et niveau de validation

- **EF-12.1** — La page distingue visibilité du profil, audience par défaut des publications, demandes d’amis, nouveaux messages et comptes bloqués.
- **EF-12.2** — **Confirmé.** Amis est la valeur initiale. Le membre peut enregistrer Amis ou Public pour le prochain nouveau post personnel et choisir une autre audience à la rédaction. Le mini-profil visible hors connexion comprend le nom affiché, le pseudo et l’avatar. Le titulaire peut masquer à tous les autres membres sa couverture et les détails de sa fiche.

> **Arbitrages produit validés.** Audience **Amis** présélectionnée au départ ; mini-profil limité rendu public. Les droits d’envoi suivent Messenger et le blocage s’applique entre comptes connectés, même dans un groupe commun. La présence d’un réglage dans la maquette ne valide pas une règle d’envoi spécifique à NodeFriends.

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

- Autres audiences, effets d’une modification après publication, réglages d’interface et propagation opérationnelle du blocage.

## Validation de la fonctionnalité

- [x] **CA-12.1** — L’audience choisie pour un post ne modifie pas automatiquement la préférence par défaut.
- [ ] **CA-12.2** — Les contrôles de visibilité s’appliquent aussi lorsque quelqu’un tente d’accéder à un contenu par lien direct.

## Maquettes et références

- [Paramètres Confidentialité](../maquettes/NodeFriends-parametres-confidentialite.webp)
- [ADR-015](../adrs/adr-015-publication-et-visibilite.md)
- [ADR-017](../adrs/adr-017-messagerie-partagee-et-blocage.md)
