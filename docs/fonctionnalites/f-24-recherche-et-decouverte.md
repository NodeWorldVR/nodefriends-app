# F-24 — Recherche et découverte

- **Lot indicatif :** MVP public proposé
- **État :** Non commencé dans le projet documentaire ; décisions non confirmées à traiter séparément.
- **Source de vérité :** [SPEC-24 · Recherche et découverte](../specs/spec-24-recherche-et-decouverte.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Aider à retrouver amis, groupes ou publications sans exposer de contenus auxquels la personne n’a pas accès.

## Acteurs et contexte

Personne connectée ; propriétaire ou auteur dont les réglages limitent la visibilité ; membre d’un groupe selon ses droits.

## Périmètre fonctionnel et niveau de validation

- **EF-24.1** — Confirmé.** L’en-tête PC présente « Rechercher des amis, des groupes, des publications… » ; l’en-tête mobile prévoit un accès par la loupe.
- **EF-24.2** — Confirmé.** Les maquettes distinguent recherche de personnes, recherche dans ses amis, recherche de groupe et recherche de conversation.
- **EF-24.3** — Proposition MVP.** La recherche globale distingue les résultats par type. Chaque résultat ouvre l’écran correspondant s’il reste accessible ; les recherches locales restent bornées à leur liste d’origine.
- **EF-24.4** — Proposition MVP.** Exclure les objets non accessibles et leurs extraits, y compris si un réglage change pendant la recherche. Les messages privés ne figurent pas dans la recherche globale.
- **EF-24.5** — Proposition MVP.** Distinguer recherche vide, en cours, sans résultat et échec. Conserver la saisie lors d’une erreur récupérable.
- **EF-24.6** — Après MVP.** Suggestions, tendances et classement personnalisé restent des enrichissements à discuter, non des engagements.

> **Arbitrages produit validés.** Les droits priment sur les résultats : lecture Public sans compte distincte de l’indexation ; groupe privé découvrable sans contenu privé ; profils et posts masqués entre comptes connectés bloqués. Le périmètre de la recherche invitée n’est pas décidé.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-24.01](../taches/t-24-01-definir-les-entites-recherchables-et-leurs-regles-de-visibilite.md) | Définir les entités recherchables et leurs règles de visibilité | Cadrage fonctionnel |
| [T-24.02](../taches/t-24-02-presenter-la-recherche-les-categories-et-les-resultats-autorises.md) | Présenter la recherche, les catégories et les résultats autorisés | Réalisation / intégration |
| [T-24.03](../taches/t-24-03-recetter-absence-de-resultat-panne-et-perte-de-droit.md) | Recetter absence de résultat, panne et perte de droit | Recette |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- [F-18 · Profils publics et profils d’autres membres](f-18-profils-publics.md)
- [F-20 · Droits et audiences des contenus](f-20-droits-et-audiences.md)
- [F-26 · Groupes, adhésion et rôles](f-26-groupes-adhesion-et-roles.md)

**Décisions liées :** [A-01](../taches/t-00-01-faire-valider-a-01-peut-on-lire-une-publication-public-sans-etre-connecte.md), [A-11](../taches/t-00-11-faire-valider-a-11-quelle-audience-par-defaut-et-quels-champs-de-profil.md)

**Bloqué par arbitrage :** maquette de la page de résultats, critères de correspondance et de tri, extraits, indexation et règles de recherche invitée ; ne pas exposer les publications des groupes privés. Les parcours du profil tiers et du détail d’un groupe sont à maqueter.

## Validation de la fonctionnalité

- [ ] **CA-24.1** — Étant donné un résultat accessible de chaque type, quand une recherche globale correspond, alors chaque type est identifiable dans les résultats.
- [ ] **CA-24.2** — Étant donné une personne homonyme mais non amie, quand on cherche dans **Mes amis**, alors elle n’apparaît pas dans la liste.
- [ ] **CA-24.3** — Étant donné un post hors audience, quand la requête contient son texte exact, alors aucun titre, extrait ou compte ne trahit son existence.
- [ ] **CA-24.4** — Étant donné un résultat dont l’accès vient d’être retiré, quand on l’ouvre, alors son contenu n’est pas affiché.
- [ ] **CA-24.5** — Étant donné un échec, quand la recherche cesse de charger, alors la requête reste disponible pour réessayer.

## Maquettes et références

- [Index des 22 maquettes](../maquettes/README.md)
- [ADR-015](../adrs/adr-015-publication-et-visibilite.md)
- [ADR-017](../adrs/adr-017-messagerie-partagee-et-blocage.md)
- [ADR-018](../adrs/adr-018-groupes-et-moderation.md)
