# F-04 — Créer une publication

- **Lot indicatif :** Socle bêta
- **État :** Non commencé dans le projet documentaire ; décisions non confirmées à traiter séparément.
- **Source de vérité :** [SPEC-04 · Créer une publication](../specs/spec-04-creation-publication.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Permettre de préparer, conserver en brouillon ou publier un post avec ou sans média.

## Acteurs et contexte

- Membre connecté, auteur de la publication.

## Périmètre fonctionnel et niveau de validation

- **EF-04.1** — **Confirmé.** Le formulaire affiche l’auteur, le texte et la visibilité. Amis est l’audience initiale, modifiable avant publication.
- **EF-04.2** — Sous « Médias », proposer Photo, Musique, Vidéo et Short. La maquette validée montre un carrousel photo : ajouter, retirer et réorganiser les éléments.
- **EF-04.3** — « Publier » et « Enregistrer le brouillon » sont deux actions séparées. Un brouillon n’est pas une publication visible par son audience.

> **Arbitrages produit validés.** Le compositeur présélectionne **Amis** sur un nouveau post ; l’auteur peut changer l’audience avant publication. Photo, Musique, Vidéo classique et Short sont au MVP, avec les [formats et limites validés](../adrs/adr-020-medias-du-mvp.md).

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-04.01](../taches/t-04-01-construire-le-compositeur-texte-et-le-choix-daudience.md) | Construire le compositeur texte et le choix d’audience | Cadrage et réalisation |
| [T-04.02](../taches/t-04-02-integrer-le-panneau-medias-et-le-reordonnancement-du-carrousel.md) | Intégrer le panneau Médias et le réordonnancement du carrousel | Réalisation / intégration |
| [T-04.03](../taches/t-04-03-relier-publier-et-enregistrer-le-brouillon-aux-resultats-distincts.md) | Relier Publier et Enregistrer le brouillon aux résultats distincts | Recette / consolidation |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- [F-20 · Droits et audiences des contenus](f-20-droits-et-audiences.md)
- [F-22 · Brouillons et cycle de publication](f-22-brouillons-et-cycle-publication.md)
- [F-23 · Médias et accessibilité](f-23-medias-et-accessibilite.md)

**Décisions liées :** [A-02](../taches/t-00-02-faire-valider-a-02-quels-comptes-servent-a-se-connecter.md), [A-05](../taches/t-00-05-faire-valider-a-05-quel-perimetre-media-pour-le-premier-lancement.md), [A-11](../taches/t-00-11-faire-valider-a-11-quelle-audience-par-defaut-et-quels-champs-de-profil.md)

- Codecs, transcodage, combinaisons de médias, gestion des fichiers incompatibles, durée de conservation et point d’accès aux brouillons.

## Validation de la fonctionnalité

- [ ] **CA-04.1** — Une publication texte seule est possible.
- [ ] **CA-04.2** — Le post reprend la visibilité choisie et l’ordre des photos présenté avant publication.
- [ ] **CA-04.3** — Le brouillon n’apparaît pas dans le fil comme une publication.

**Recette des arbitrages validés (complément de cette vue) :**

- [ ] À l’ouverture d’un nouveau post, Amis est présélectionné et l’auteur peut choisir Public avant publication.

## Maquettes et références

- [Créer une publication PC](../maquettes/NodeFriends-creer-une-publication-pc.webp)
- [Créer une publication mobile](../maquettes/NodeFriends-creer-une-publication-mobile.webp)
- [ADR-015](../adrs/adr-015-publication-et-visibilite.md)
- [ADR-020](../adrs/adr-020-medias-du-mvp.md)
