# T-08.02 — Intégrer la recherche et la liste des invitations

- **Fonctionnalité :** [F-08 · Groupes](../fonctionnalites/f-08-groupes.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** MVP public proposé
- **État :** À faire, dans le périmètre et le lot retenus
- **Références :** [SPEC-08 · Groupes](../specs/spec-08-groupes.md) · [Sommaire des tâches](README.md)

## Objectif

Intégrer la recherche et la liste des invitations.

## Périmètre et travail

- **EF-08.1** — Afficher « Mes groupes » et « Découvrir », la recherche de groupe et une entrée pour les invitations.

- Décision appliquée : Représenter invitation ou demande pour un groupe privé et adhésion directe pour un groupe ouvert.

## Dépendances et décisions

- [ADR-018](../adrs/adr-018-groupes-et-moderation.md)

- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-26 · Groupes, adhésion et rôles](../fonctionnalites/f-26-groupes-adhesion-et-roles.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-08.2** — Les invitations sont distinguées de la liste des groupes.

- [ ] **Recette de l’arbitrage** — À identité inchangée, adhérer directement à un groupe ouvert ; pour un groupe privé, vérifier qu’une demande en attente ne donne pas les droits de membre.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
