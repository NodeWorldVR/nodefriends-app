# F-01 — Accueil public

- **Lot indicatif :** Socle bêta
- **État :** Non commencé dans le projet documentaire ; décisions non confirmées à traiter séparément.
- **Source de vérité :** [SPEC-01 · Accueil public](../specs/spec-01-accueil-public.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Présenter NodeFriends, réseau social libre et open source pour un public généraliste.

## Acteurs et contexte

- Visiteur non connecté.

## Périmètre fonctionnel et niveau de validation

- **EF-01.1** — L’accueil présente la promesse et le bouton principal « Créer un compte » ; l’accès « Connexion » reste distinct.
- **EF-01.2** — La présentation cite les photos, la musique et les vidéos. GitHub reste un lien discret en pied de page, sans bouton « Voir le code source » mis en avant.
- **EF-01.3** — Les écrans de création de compte et de connexion du site NodeWorld VR servent de référence visuelle. NodeWorld VR gère le compte commun.

> **Arbitrages produit validés.** La bêta NodeFriends est sur invitation, y compris si le compte commun attend encore l’accès au jeu VR. Une invitation NodeFriends ne donne pas accès au jeu.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-01.01](../taches/t-01-01-integrer-la-page-publique-et-le-cta-dinscription.md) | Intégrer la page publique et le CTA d’inscription | Cadrage et réalisation |
| [T-01.02](../taches/t-01-02-presenter-les-formats-de-partage-et-lacces-a-github.md) | Présenter les formats de partage et l’accès à GitHub | Réalisation / intégration |
| [T-01.03](../taches/t-01-03-recetter-les-orientations-visiteur-sur-pc-et-mobile.md) | Recetter les orientations visiteur sur PC et mobile | Recette |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- Aucun.

**Décisions liées :** [A-02](../taches/t-00-02-faire-valider-a-02-quels-comptes-servent-a-se-connecter.md)

- Détails du retour après accès et licence précise ; voir l’[ADR d’identité](../adrs/adr-010-identite-et-sso.md).

## Validation de la fonctionnalité

- [ ] **CA-01.1** — Sur PC et mobile, « Créer un compte » est le bouton principal et « Voir le code source » n’est pas affiché en bouton.
- [ ] **CA-01.2** — Les entrées « Créer un compte » et « Connexion » mènent au parcours du compte commun, pas à une création de compte NodeFriends distinct.

## Maquettes et références

- [Accueil public PC](../maquettes/NodeFriends-bureau-public-medias.webp)
- [Accueil public mobile](../maquettes/NodeFriends-mobile-public-medias.webp)
- [ADR-019](../adrs/adr-019-fermeture-et-beta.md)
