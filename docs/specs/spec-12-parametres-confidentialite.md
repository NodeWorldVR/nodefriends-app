# SPEC-12 — Paramètres : Confidentialité

**Statut :** Référence des maquettes validées. Les compléments de comportement sont détaillés et qualifiés dans les fiches liées ; les critères ne sont pas des tests exécutés.

## Objectif

Gérer qui peut voir le profil et interagir avec le membre.

## Acteurs et préconditions

- Membre connecté.

## Exigences fonctionnelles

- **EF-12.1** — La page distingue visibilité du profil, audience par défaut des publications, demandes d’amis, nouveaux messages et comptes bloqués.
- **EF-12.2** — L’audience proposée lors de la rédaction peut être changée pour une publication donnée. Les valeurs illustrées dans la maquette ne sont pas des réglages universels.

## Parcours principaux

1. Le membre ouvre la rubrique, consulte ses choix puis modifie le réglage voulu. Il peut aussi repérer « Gérer les comptes bloqués ».

## États et cas limites

- À concevoir : confirmation, erreur de modification, compte bloqué ou liste vide.

## Critères d’acceptation

- [ ] **CA-12.1** — L’audience choisie pour un post ne modifie pas automatiquement la préférence par défaut.
- [ ] **CA-12.2** — Les contrôles de visibilité s’appliquent aussi lorsque quelqu’un tente d’accéder à un contenu par lien direct.

## Points à valider

- Liste des audiences possibles, valeurs initiales, effet rétroactif des changements et portée exacte du blocage.

## Références

- [Sommaire des spécifications](README.md)
- [Paramètres Confidentialité](../maquettes/NodeFriends-parametres-confidentialite.webp)
- [Complément : SPEC-20 · Droits et audiences des contenus](spec-20-droits-et-audiences.md)
- [Complément : SPEC-21 · Blocage et masquage](spec-21-blocage-et-masquage.md)
- [Complément : SPEC-39 — Liens directs, états d’accès et navigation](spec-39-liens-et-perte-acces.md)
