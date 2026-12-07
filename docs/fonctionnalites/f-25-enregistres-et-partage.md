# F-25 — Enregistrés et partage

- **Lot indicatif :** MVP public proposé
- **État :** Non commencé dans le projet documentaire ; décisions non confirmées à traiter séparément.
- **Source de vérité :** [SPEC-25 · Enregistrés et partage](../specs/spec-25-enregistres-et-partage.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Retrouver un post ou le transmettre sans modifier sa visibilité ni divulguer un contenu devenu inaccessible.

## Acteurs et contexte

Lecteur connecté disposant de l’accès au post ; destinataire du lien, éventuellement non connecté ; auteur ayant fixé une audience.

## Périmètre fonctionnel et niveau de validation

- **EF-25.1** — Confirmé.** Le détail de publication présente **Partager** et une action de marque-page ; **Enregistrés** existe dans la navigation PC.
- **EF-25.2** — Proposition MVP.** Enregistrer et retirer un post de sa liste personnelle ; montrer le changement sur la commande. Cette action ne republie pas le contenu.
- **EF-25.3** — Proposition MVP.** L’action **Partager** permet de copier le lien vers le détail, sans modifier l’audience. L’ouverture du lien est soumise aux droits actuels du destinataire.
- **EF-25.4** — Proposition MVP.** Si un post n’est plus accessible, ne pas afficher son contenu dans **Enregistrés**, ni en aperçu d’un lien. Préserver les autres enregistrements.
- **EF-25.5** — Après MVP.** Collections d’enregistrés ou repartage sous forme de nouveau post à étudier séparément ; aucune extension de visibilité implicite.

> **Arbitrage produit validé.** Un lien d’un post Public peut être ouvert sans compte ; partager un lien ne change pas l’audience. Aperçus externes, indexation et interactions invitées restent à décider.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-25.01](../taches/t-25-01-raccorder-enregistrer-et-retirer-un-enregistrement.md) | Raccorder Enregistrer et retirer un enregistrement | Cadrage et réalisation |
| [T-25.02](../taches/t-25-02-preparer-le-partage-qui-conserve-laudience-de-loriginal.md) | Préparer le partage qui conserve l’audience de l’original | Réalisation / intégration |
| [T-25.03](../taches/t-25-03-recetter-un-lien-ou-favori-apres-retrait-ou-changement-daudience.md) | Recetter un lien ou favori après retrait ou changement d’audience | Recette |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- [F-20 · Droits et audiences des contenus](f-20-droits-et-audiences.md)
- [F-39 · Liens directs, états d’accès et navigation](f-39-liens-et-perte-acces.md)

**Décisions liées :** [A-01](../taches/t-00-01-faire-valider-a-01-peut-on-lire-une-publication-public-sans-etre-connecte.md)

- Bloqué par arbitrage : accès mobile à Enregistrés, maquette de la liste, aperçu externe, indexation, interactions invitées et destinations du partage.

## Validation de la fonctionnalité

- [ ] **CA-25.1** — Étant donné un lecteur autorisé, quand il enregistre puis ouvre **Enregistrés**, alors une entrée mène au post.
- [ ] **CA-25.2** — Étant donné deux lecteurs ayant enregistré le même post, quand l’un le retire, alors la liste de l’autre ne change pas.
- [ ] **CA-25.3** — Étant donné un lien copié pour un post destiné aux amis, quand un ami autorisé l’ouvre, alors il voit le même post, sans changement d’audience.
- [ ] **CA-25.4** — Étant donné ce même lien, quand une personne exclue l’ouvre, alors aucun contenu du post ne lui est révélé.
- [ ] **CA-25.5** — Étant donné un post devenu inaccessible, quand on consulte ses enregistrés, alors il ne divulgue plus d’information et les autres éléments restent consultables.

## Maquettes et références

- [Index des 22 maquettes](../maquettes/README.md)
- [ADR-015](../adrs/adr-015-publication-et-visibilite.md)
