# T-10.02 — Mettre en place Publications, Médias et À propos

- **Fonctionnalité :** [F-10 · Profil personnel](../fonctionnalites/f-10-profil.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** Socle bêta
- **État :** Onglets du profil personnel raccordés et recette locale effectuée ; profil tiers distinct
- **Références :** [SPEC-10 · Profil personnel](../specs/spec-10-profil.md) · [Sommaire des tâches](README.md)

## Objectif

Mettre en place Publications, Médias et À propos.

## Périmètre et travail

- **EF-10.2** — Le profil distingue Publications, Médias et À propos ; l’entrée « Modifier le profil » est distincte des Paramètres.

## Dépendances et décisions

Publications et Médias incluent les posts personnels et les posts de groupe dont le lecteur a le droit de voir le contenu. L’onglet Médias affiche uniquement les photos, musiques et vidéos publiées et autorisées, dont les Shorts ; aucun original de la bibliothèque privée, brouillon, média masqué ni compteur déduit d’un contenu inaccessible.

- [F-02 · Navigation connectée](../fonctionnalites/f-02-navigation.md)
- [F-18 · Profils publics et profils d’autres membres](../fonctionnalites/f-18-profils-publics.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-10.1** — Le contenu affiché correspond à la rubrique choisie ; « Médias » n’est pas limité aux photos.
- [ ] **CA-10.2** — Les contenus masqués par les réglages de visibilité ne sont pas exposés à un tiers.

**Recette locale :** `tests/profile-tabs.unit.test.ts` et étape T-10.02 dans `tests/e2e-db/own-profile.spec.ts`. Un membre peut lire le contenu accessible de ses groupes, mais la perte d’adhésion à un groupe privé retire l’aperçu et le lien direct. La page n’est pas un profil tiers.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
