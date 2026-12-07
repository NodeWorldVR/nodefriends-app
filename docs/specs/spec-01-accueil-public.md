# SPEC-01 — Accueil public

**Statut :** Référence des maquettes validées. Les compléments de comportement sont détaillés et qualifiés dans les fiches liées ; les critères ne sont pas des tests exécutés.

## Objectif

Présenter NodeFriends, réseau social libre et open source pour un public généraliste.

## Acteurs et préconditions

- Visiteur non connecté.

## Exigences fonctionnelles

- **EF-01.1** — L’accueil présente la promesse et le bouton principal « Créer un compte » ; l’accès « Connexion » reste distinct.
- **EF-01.2** — La présentation cite les photos, la musique et les vidéos. GitHub reste un lien discret en pied de page, sans bouton « Voir le code source » mis en avant.
- **EF-01.3** — Les écrans de création de compte et de connexion du site NodeWorld VR servent de référence visuelle ; cela ne définit pas où sont gérés les comptes.

## Parcours principaux

1. Le visiteur découvre le réseau, puis choisit de créer un compte ou d’accéder à la connexion.
2. Le visiteur peut trouver le lien GitHub sans interrompre le parcours principal.

## États et cas limites

- Sur mobile, les appels à l’action restent visibles et lisibles dans une seule colonne.
- L’accueil public n’utilise pas la navigation réservée aux membres connectés.

## Critères d’acceptation

- [ ] **CA-01.1** — Sur PC et mobile, « Créer un compte » est le bouton principal et « Voir le code source » n’est pas affiché en bouton.
- [ ] **CA-01.2** — L’interface n’affirme pas que le compte NodeWorld VR fonctionne sur NodeFriends.

## Points à valider

- Destination et gestion des comptes ; licence et adresse du futur dépôt GitHub.

## Références

- [Sommaire des spécifications](README.md)
- [Accueil public PC](../maquettes/NodeFriends-bureau-public-medias.webp)
- [Accueil public mobile](../maquettes/NodeFriends-mobile-public-medias.webp)
- [Décision associée](../adrs/adr-009-distribution-open-source.md)
- [Complément : SPEC-16 · Inscription et accès](spec-16-inscription-et-acces.md)
- [Complément : SPEC-37 — Première utilisation et démarrage à vide](spec-37-parcours-de-demarrage.md)
