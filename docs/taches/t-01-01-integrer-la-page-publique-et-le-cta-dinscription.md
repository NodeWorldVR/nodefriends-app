# T-01.01 — Intégrer la page publique et le CTA d’inscription

- **Fonctionnalité :** [F-01 · Accueil public](../fonctionnalites/f-01-accueil-public.md)
- **Type :** Cadrage et réalisation
- **Lot indicatif :** Socle bêta
- **État :** Accueil et liens du compte commun vérifiés localement ; SSO réel non recetté
- **Références :** [SPEC-01 · Accueil public](../specs/spec-01-accueil-public.md) · [Sommaire des tâches](README.md)

## Objectif

Intégrer la page publique et le CTA d’inscription.

## Périmètre et travail

- [Interface et vérification · EF-01.1 · CA-01.1](../specs/spec-01-accueil-public.md#interface-et-vérification)

- **EF-01.1** — L’accueil présente la promesse et le bouton principal « Créer un compte » ; l’accès « Connexion » reste distinct.
- **EF-01.3** — Les écrans de création de compte et de connexion du site NodeWorld VR servent de référence visuelle. NodeWorld VR gère le compte commun.

## Dépendances et décisions

- [A-02 · Identité et SSO validés, recette en staging ouverte](./t-00-02-faire-valider-a-02-quels-comptes-servent-a-se-connecter.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-01.1** — Sur PC et mobile, « Créer un compte » est le bouton principal et « Voir le code source » n’est pas affiché en bouton.

Sur les profils Playwright ordinateur et mobile, l’accueil présente la promesse, un CTA principal « Créer un compte » dans le contenu et un lien « Connexion » distinct dans l’en-tête. Les deux parcours du compte commun sont vérifiés avec des destinations simulées. Aucun compte n’est créé sur NodeWorld et le SSO réel reste hors de la recette locale.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
