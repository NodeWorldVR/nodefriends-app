# F-10 — Profil personnel

- **Lot indicatif :** Socle bêta
- **État :** Affichage, onglets et édition du profil personnel vérifiés localement ; profil tiers distinct.
- **Source de vérité :** [SPEC-10 · Profil personnel](../specs/spec-10-profil.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Présenter son identité, ses publications et ses médias.

## Acteurs et contexte

- Membre sur son propre profil.

## Périmètre fonctionnel et niveau de validation

- **EF-10.1** — Afficher couverture, avatar, nom, description et informations de profil visibles dans la maquette.
- **EF-10.2** — Le profil distingue Publications, Médias et À propos ; l’entrée « Modifier le profil » est distincte des Paramètres.

> **Arbitrage produit validé.** Le mini-profil visible hors session est limité au nom affiché, au pseudo et à l’avatar. La bio et les autres champs nécessitent un membre autorisé ; les posts explicitement Public restent lisibles.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

## Provenance et accès

Le pseudo et l’avatar viennent du compte commun NodeWorld. « Membre depuis » correspond à sa date de création, lue dans la fiche détaillée NodeWorld ; si la date n’est pas accessible, masquer la ligne plutôt qu’afficher une date NodeFriends. Le nom d’affichage, la couverture, la bio, la ville et les centres d’intérêt sont propres à NodeFriends. Cette fiche personnelle et sa couverture ne sont accessibles qu’au titulaire connecté ; les règles de la fiche consultée par d’autres sont séparées (SPEC-18).

## Rubriques

Publications et Médias incluent les posts personnels et les posts de groupe dont le lecteur a le droit de voir le contenu. L’onglet Médias affiche uniquement les photos, musiques et vidéos publiées et autorisées, dont les Shorts ; aucun original de la bibliothèque privée, brouillon, média masqué ni compteur déduit d’un contenu inaccessible.

## Édition

« Modifier le profil » est distinct de « Paramètres ». L’édition ne modifie que le nom d’affichage, la bio, la ville, les centres d’intérêt et la couverture propres à NodeFriends. Elle propose l’import d’une photo ou le choix d’une photo de la bibliothèque privée, ainsi que le retrait de la couverture sans supprimer l’original. L’import conserve l’original dans la bibliothèque ; seule une copie WebP sans métadonnées incorporées est utilisée en couverture. Réutiliser la validation photo JPEG, PNG ou WebP, 10 Mo maximum. Les champs locaux, hors clés de stockage, sont inclus dans le JSON d’export du titulaire.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-10.01](../taches/t-10-01-afficher-la-couverture-lavatar-et-les-informations-du-profil.md) | Afficher la couverture, l’avatar et les informations du profil | Cadrage et réalisation |
| [T-10.02](../taches/t-10-02-mettre-en-place-publications-medias-et-a-propos.md) | Mettre en place Publications, Médias et À propos | Réalisation / intégration |
| [T-10.03](../taches/t-10-03-relier-modifier-le-profil-et-parametres-sans-melanger-leurs-roles.md) | Relier Modifier le profil et Paramètres sans mélanger leurs rôles | Recette / consolidation |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- [F-02 · Navigation connectée](f-02-navigation.md)
- [F-18 · Profils publics et profils d’autres membres](f-18-profils-publics.md)

**Décisions liées :** Voir les points ouverts de la spécification ; aucune décision technique n’est déduite.

- Écran d’édition, champs obligatoires, profil d’un tiers et affichage exact selon l’audience.

## Validation de la fonctionnalité

- [ ] **CA-10.1** — Le contenu affiché correspond à la rubrique choisie ; « Médias » n’est pas limité aux photos.
- [ ] **CA-10.2** — Les contenus masqués par les réglages de visibilité ne sont pas exposés à un tiers.

## Maquettes et références

- [Profil PC](../maquettes/NodeFriends-profil.webp)
- [ADR-015](../adrs/adr-015-publication-et-visibilite.md)
