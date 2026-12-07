# T-01.03 — Recetter les orientations visiteur sur PC et mobile

- **Fonctionnalité :** [F-01 · Accueil public](../fonctionnalites/f-01-accueil-public.md)
- **Type :** Recette
- **Lot indicatif :** Socle bêta
- **État :** À faire, dans le périmètre et le lot retenus
- **Références :** [SPEC-01 · Accueil public](../specs/spec-01-accueil-public.md) · [Sommaire des tâches](README.md)

## Objectif

Recetter les orientations visiteur sur PC et mobile.

## Périmètre et travail

- **EF-01.1** — L’accueil présente la promesse et le bouton principal « Créer un compte » ; l’accès « Connexion » reste distinct.
- **EF-01.2** — La présentation cite les photos, la musique et les vidéos. GitHub reste un lien discret en pied de page, sans bouton « Voir le code source » mis en avant.
- **EF-01.3** — Les écrans de création de compte et de connexion du site NodeWorld VR servent de référence visuelle. NodeWorld VR gère le compte commun.

## Dépendances et décisions

- [T-01.01 · Intégrer la page publique et le CTA d’inscription](./t-01-01-integrer-la-page-publique-et-le-cta-dinscription.md)
- [T-01.02 · Présenter les formats de partage et l’accès à GitHub](./t-01-02-presenter-les-formats-de-partage-et-lacces-a-github.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-01.1** — Sur PC et mobile, « Créer un compte » est le bouton principal et « Voir le code source » n’est pas affiché en bouton.
- [ ] **CA-01.2** — Les entrées « Créer un compte » et « Connexion » mènent au parcours du compte commun, pas à une création de compte NodeFriends distinct.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
