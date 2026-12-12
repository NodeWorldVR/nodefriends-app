# T-10.03 — Relier Modifier le profil et Paramètres sans mélanger leurs rôles

- **Fonctionnalité :** [F-10 · Profil personnel](../fonctionnalites/f-10-profil.md)
- **Type :** Recette / consolidation
- **Lot indicatif :** Socle bêta
- **État :** Édition des champs propres à NodeFriends et de la couverture vérifiée localement
- **Références :** [SPEC-10 · Profil personnel](../specs/spec-10-profil.md) · [Sommaire des tâches](README.md)

## Objectif

Relier Modifier le profil et Paramètres sans mélanger leurs rôles.

## Périmètre et travail

- **EF-10.2** — Le profil distingue Publications, Médias et À propos ; l’entrée « Modifier le profil » est distincte des Paramètres.

## Dépendances et décisions

« Modifier le profil » est distinct de « Paramètres ». L’édition ne modifie que le nom d’affichage, la bio, la ville, les centres d’intérêt et la couverture propres à NodeFriends. Elle propose l’import d’une photo ou le choix d’une photo de la bibliothèque privée, ainsi que le retrait de la couverture sans supprimer l’original. L’import conserve l’original dans la bibliothèque ; seule une copie WebP sans métadonnées incorporées est utilisée en couverture. Réutiliser la validation photo JPEG, PNG ou WebP, 10 Mo maximum. Les champs locaux, hors clés de stockage, sont inclus dans le JSON d’export du titulaire.

- [F-02 · Navigation connectée](../fonctionnalites/f-02-navigation.md)
- [F-18 · Profils publics et profils d’autres membres](../fonctionnalites/f-18-profils-publics.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-10.2** — Les contenus masqués par les réglages de visibilité ne sont pas exposés à un tiers.

**Recette locale :** `tests/edit-profile.unit.test.ts` et étape T-10.03 de `tests/e2e-db/own-profile.spec.ts`. Import invalide, original privé inchangé, copie sans métadonnées, image de la bibliothèque, retrait de la couverture et navigation distincte.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
