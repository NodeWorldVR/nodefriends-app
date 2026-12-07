# SPEC-10 — Profil personnel

**Statut :** Référence des maquettes validées. Les compléments de comportement sont détaillés et qualifiés dans les fiches liées ; les critères ne sont pas des tests exécutés.

## Objectif

Présenter son identité, ses publications et ses médias.

## Acteurs et préconditions

- Membre sur son propre profil.

## Exigences fonctionnelles

- **EF-10.1** — Afficher couverture, avatar, nom, description et informations de profil visibles dans la maquette.
- **EF-10.2** — Le profil distingue Publications, Médias et À propos ; l’entrée « Modifier le profil » est distincte des Paramètres.

## Parcours principaux

1. Le membre ouvre son profil, change de rubrique et repère la modification du profil.

## États et cas limites

- À concevoir : pas d’avatar, pas de publication, champ facultatif absent. Le profil vu par un tiers n’est pas la même vue.

## Critères d’acceptation

- [ ] **CA-10.1** — Le contenu affiché correspond à la rubrique choisie ; « Médias » n’est pas limité aux photos.
- [ ] **CA-10.2** — Les contenus masqués par les réglages de visibilité ne sont pas exposés à un tiers.

## Points à valider

- Écran d’édition, champs obligatoires, profil d’un tiers et affichage exact selon l’audience.

## Références

- [Sommaire des spécifications](README.md)
- [Profil PC](../maquettes/NodeFriends-profil.webp)
- [Complément : SPEC-18 · Profils publics et profils d’autres membres](spec-18-profils-publics.md)
- [Complément : SPEC-20 · Droits et audiences des contenus](spec-20-droits-et-audiences.md)
