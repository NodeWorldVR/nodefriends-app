# T-01.01 — Intégrer la page publique et le CTA d’inscription

- **Fonctionnalité :** [F-01 · Accueil public](../fonctionnalites/f-01-accueil-public.md)
- **Type :** Cadrage et réalisation
- **Lot indicatif :** Socle bêta
- **État :** À faire ; raccordement au parcours défini dans l’ADR-010
- **Références :** [SPEC-01 · Accueil public](../specs/spec-01-accueil-public.md) · [Sommaire des tâches](README.md)

## Objectif

Intégrer la page publique et le CTA d’inscription.

## Périmètre et travail

- **EF-01.1** — L’accueil présente la promesse et le bouton principal « Créer un compte » ; l’accès « Connexion » reste distinct.
- **EF-01.3** — Les écrans de création de compte et de connexion du site NodeWorld VR servent de référence visuelle. NodeWorld VR gère le compte commun.

## Dépendances et décisions

- [A-02 · Identité et SSO validés, recette en staging ouverte](./t-00-02-faire-valider-a-02-quels-comptes-servent-a-se-connecter.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-01.1** — Sur PC et mobile, « Créer un compte » est le bouton principal et « Voir le code source » n’est pas affiché en bouton.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
