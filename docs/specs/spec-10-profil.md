# SPEC-10 — Profil personnel

**Statut :** Référence des maquettes validées. Les compléments de comportement sont détaillés et qualifiés dans les fiches liées ; les critères ne sont pas des tests exécutés.

## Objectif

Présenter son identité, ses publications et ses médias.

## Acteurs et préconditions

- Membre sur son propre profil.

## Exigences fonctionnelles

- **EF-10.1** — Afficher couverture, avatar, nom, description et informations de profil visibles dans la maquette.
- **EF-10.2** — Le profil distingue Publications, Médias et À propos ; l’entrée « Modifier le profil » est distincte des Paramètres.

## Provenance des informations

Le pseudo et l’avatar viennent du compte commun NodeWorld. « Membre depuis » correspond à sa date de création, lue dans la fiche détaillée NodeWorld ; si la date n’est pas accessible, masquer la ligne plutôt qu’afficher une date NodeFriends. Le nom d’affichage, la couverture, la bio, la ville et les centres d’intérêt sont propres à NodeFriends. Cette fiche personnelle et sa couverture ne sont accessibles qu’au titulaire connecté ; les règles de la fiche consultée par d’autres sont séparées (SPEC-18).

## Rubriques du profil

Publications et Médias incluent les posts personnels et les posts de groupe dont le lecteur a le droit de voir le contenu. L’onglet Médias affiche uniquement les photos, musiques et vidéos publiées et autorisées, dont les Shorts ; aucun original de la bibliothèque privée, brouillon, média masqué ni compteur déduit d’un contenu inaccessible.

## Édition du profil personnel

« Modifier le profil » est distinct de « Paramètres ». L’édition ne modifie que le nom d’affichage, la bio, la ville, les centres d’intérêt et la couverture propres à NodeFriends. Elle propose l’import d’une photo ou le choix d’une photo de la bibliothèque privée, ainsi que le retrait de la couverture sans supprimer l’original. L’import conserve l’original dans la bibliothèque ; seule une copie WebP sans métadonnées incorporées est utilisée en couverture. Réutiliser la validation photo JPEG, PNG ou WebP, 10 Mo maximum. Les champs locaux, hors clés de stockage, sont inclus dans le JSON d’export du titulaire.

## Interface et vérification

Distinguer la vue personnelle de « Voir mon mini-profil public ». Limiter cet aperçu à l’avatar, au nom affiché et au pseudo. Garder la biographie et la ville hors de cet aperçu.

**Contrôle complémentaire · EF-10.1 · CA-10.2** — Depuis un post Public, vérifier hors connexion que seuls les trois champs autorisés accompagnent le post et que la publication reste lisible.

[Maquette de travail](../maquettes/parcours.html#profil) · [T-10.01](../taches/t-10-01-afficher-la-couverture-lavatar-et-les-informations-du-profil.md) · [CT-10.2](../qualite/cas-de-test/ct-10-profil.md#ct-10-2) · [E2E-05](../qualite/e2e/e2e-05.md)

## Parcours principaux

1. Le membre ouvre son profil, change de rubrique et repère la modification du profil.

## États et cas limites

- Le profil personnel n’affiche pas de donnée facultative inventée : image neutre en l’absence de couverture, icône en l’absence d’avatar. Le profil vu par un tiers n’est pas la même vue.

## Critères d’acceptation

- [x] **CA-10.1** — Le contenu affiché correspond à la rubrique choisie ; « Médias » n’est pas limité aux photos.
- [ ] **CA-10.2** — Les contenus masqués par les réglages de visibilité ne sont pas exposés à un tiers.

## Points à valider

- Profil d’un tiers et affichage exact selon l’audience.

## Références

- [Sommaire des spécifications](README.md)
- [Profil PC](../maquettes/NodeFriends-profil.webp)
- [Complément : SPEC-18 · Profils publics et profils d’autres membres](spec-18-profils-publics.md)
- [Complément : SPEC-20 · Droits et audiences des contenus](spec-20-droits-et-audiences.md)
