# ADR-021 · Recherche globale et contrôle des accès

- **Statut :** Validé pour le MVP
- **Date :** 2026-12-09

## Contexte

La recherche doit retrouver des contenus et des profils dans NodeFriends sans créer un autre accès aux données privées. La navigation et les règles de lecture des écrans d’origine continuent de s’appliquer.

## Décision

La recherche est réservée aux membres connectés. Elle distingue Membres (nom affiché et pseudo du mini-profil existant), Groupes (nom) et Publications (texte du post). La correspondance est partielle et ignore les accents et la casse. Les membres et groupes sont ordonnés par nom, les publications de la plus récente à la plus ancienne. Seul un post lisible fournit un extrait court autour de la correspondance. Les posts d’un groupe privé n’apparaissent que pour ses membres autorisés ; son nom peut rester découvrable.

Le serveur réutilise PostgreSQL et les contrôles NodeWorld existants. Il filtre les candidats, vérifie les droits de lecture, puis construit les résultats et la pagination. Les écrans d’origine contrôlent de nouveau l’accès. Aucun service d’indexation, aucune copie supplémentaire des profils, aucune indexation publique et aucune recherche dans la messagerie, les commentaires ou les originaux privés. En cas d’indisponibilité, conserver la requête ; un compte en attente du jeu peut consulter l’annuaire des groupes mais ne voit pas un résultat qui dépend d’une relation impossible à vérifier.

## Diagramme

```mermaid
flowchart LR
  A["Membre connecté"] --> S["Onglet et terme de recherche"]
  S --> P["Candidats PostgreSQL"]
  P --> V{"Droits actuels vérifiables ?"}
  V -->|"Autorisé"| R["Résultat, extrait et pagination"]
  V -->|"Non autorisé"| X["Aucune donnée du candidat"]
  R --> D["Écran d’origine : vérifier les droits"]
  S -->|"Source indisponible"| E["Conserver la saisie et proposer de réessayer"]
```

## Conséquences

- Une publication masquée, retirée, devenue inaccessible ou dont l’auteur a fermé son profil ne donne plus d’extrait.
- La recherche Membres couvre les mini-profils disponibles côté NodeFriends, pas l’ensemble des comptes NodeWorld VR. L’activation de la bêta ne contourne pas les refus de l’API NodeWorld.
- Le MVP n’a pas de suggestions ou de classement personnalisé ; une éventuelle stratégie d’indexation reste à décider séparément.

## Références

- [SPEC-24 · Recherche et découverte](../specs/spec-24-recherche-et-decouverte.md)
- [ADR-015 · Lecture publique et audience](adr-015-publication-et-visibilite.md)
- [ADR-018 · Groupes et modération](adr-018-groupes-et-moderation.md)
- [PostgreSQL · Fonctions de texte](https://www.postgresql.org/docs/15/functions-string.html)
