# T-08.02 — Intégrer la recherche et la liste des invitations

- **Fonctionnalité :** [F-08 · Groupes](../fonctionnalites/f-08-groupes.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** MVP public proposé
- **État :** Terminé pour le périmètre validé ; recette locale
- **Références :** [SPEC-08 · Groupes](../specs/spec-08-groupes.md) · [Sommaire des tâches](README.md)

## Objectif

Intégrer la recherche et la liste des invitations.

## Périmètre et travail

- [Interface et vérification · EF-08.1 · CA-08.2](../specs/spec-08-groupes.md#interface-et-vérification)

- **EF-08.1** — Afficher « Mes groupes » et « Découvrir », la recherche de groupe et une entrée pour les invitations.

- Décision appliquée : Représenter invitation ou demande pour un groupe privé et adhésion directe pour un groupe ouvert.

- **EF-26.9** — Le responsable d’un groupe privé peut inviter nominativement un membre NodeFriends en collant son lien de profil NodeWorld, même hors amis. Le destinataire accepte ou refuse depuis Groupes → Invitations. Le responsable peut aussi créer et révoquer un lien d’invitation à usage unique, valable sept jours ; il ne donne accès qu’après acceptation explicite par un membre NodeFriends connecté.

## Dépendances et décisions

- [ADR-018](../adrs/adr-018-groupes-et-moderation.md)

- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-26 · Groupes, adhésion et rôles](../fonctionnalites/f-26-groupes-adhesion-et-roles.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-08.2** — Les invitations sont distinguées de la liste des groupes.

- [x] **Recette de l’arbitrage** — À identité inchangée, adhérer directement à un groupe ouvert ; pour un groupe privé, vérifier qu’une demande en attente ne donne pas les droits de membre.

**Recette locale.** Invitation hors amis, révocation, accès uniquement après acceptation, lien expiré, lien révoqué et deux acceptations simultanées dont une seule réussit. Voir [E2E-13](../qualite/e2e/e2e-13.md).

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
