# T-01.02 — Présenter les formats de partage et l’accès à GitHub

- **Fonctionnalité :** [F-01 · Accueil public](../fonctionnalites/f-01-accueil-public.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** Socle bêta
- **État :** Formats et lien GitHub vérifiés sur ordinateur et mobile
- **Références :** [SPEC-01 · Accueil public](../specs/spec-01-accueil-public.md) · [Sommaire des tâches](README.md)

## Objectif

Présenter les formats de partage et l’accès à GitHub.

## Périmètre et travail

- **EF-01.2** — La présentation cite les photos, la musique et les vidéos. GitHub reste un lien discret en pied de page, sans bouton « Voir le code source » mis en avant.

## Dépendances et décisions

- Aucun.

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-01.1** — Sur PC et mobile, « Créer un compte » est le bouton principal et « Voir le code source » n’est pas affiché en bouton.

La page nomme les photos, la musique et les vidéos. GitHub a un seul lien avec son logo dans le pied de page, pas de CTA principal ni de bouton « Voir le code source ». Les tests vérifient le lien local et son adresse, pas l’accès au dépôt privé. Le ticket ne modifie ni la visibilité ni la licence du dépôt.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
