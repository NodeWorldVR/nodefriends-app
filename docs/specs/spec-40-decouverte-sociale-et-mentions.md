# SPEC-40 — Découverte sociale et mentions

**Statut :** Dossier fonctionnel ; seuls les éléments marqués « Confirmé » sont validés.

## Objectif

Cadrer l’extension vers la découverte de conversations publiques, sans la confondre avec l’amitié.

## Acteurs et préconditions

Membres connectés ; personne mentionnée ; lecteurs selon les audiences à retenir.

## Exigences fonctionnelles

- **EF-40.1** — **Confirmé.** La recherche de maquette propose des amis, groupes et publications ; « Commentaires et mentions » existe dans les réglages de notifications.
- **EF-40.2** — **Proposition MVP.** Découverte de personnes et d’espaces auxquels un membre a droit ; ne pas assimiler une suggestion de recherche à une invitation envoyée.
- **EF-40.3** — **Proposition après MVP.** Suivre un compte sans amitié, sujets ou mots-dièse, fils publics et diffusion recommandée à étudier comme fonctions distinctes.
- **EF-40.4** — **Confirmé.** Les mentions `@pseudo` dans les publications et commentaires peuvent déclencher une alerte interne à l’envoi initial, pour un membre qui peut déjà lire le contenu, même s’il n’est pas ami. À la prochaine activité du destinataire, NodeFriends vérifie les droits de ce compte avant d’afficher ou de compter l’alerte. Modifier le texte n’envoie pas d’alerte. Ni la mention ni son alerte ne modifient l’audience.

## Parcours principaux

1. Chercher une personne puis ouvrir sa fiche si elle est visible ; le choix de l’ajouter reste une action séparée.
2. Dans une publication de test, comparer l’affichage d’une mention avec un destinataire autorisé et un destinataire non autorisé (proposition).
3. Distinguer l’effet d’un éventuel abonnement de celui d’une amitié, avant tout ajout au périmètre.

## États et cas limites

- Personne renommée, supprimée, masquée ou bloquée ; notification ancienne pour un contenu qui n’est plus visible.
- Une mention n’élargit pas d’elle-même l’audience de la publication (proposition).

## Critères d’acceptation

- [x] **CA-40.1** — Quand le membre clique un résultat de recherche de personne, alors aucune demande d’ami n’est envoyée par simple consultation.
- [x] **CA-40.2** — Quand une personne est mentionnée dans un post auquel elle n’a pas accès, alors la mention ne lui accorde pas l’accès (proposition).
- [x] **CA-40.3** — Quand un contenu mentionné devient inaccessible, alors l’ouverture d’une alerte ne montre pas le contenu masqué (proposition).
- [ ] **CA-40.4** — Étant donné qu’aucun abonnement n’a été validé, quand le guide du MVP est consulté, alors il ne présente pas le suivi unilatéral comme disponible.

## Points à valider

- Faut-il séparer amis et abonnements ? Sujets, mots-dièse, découverte publique et règles de notification.

## Références

- [Sommaire des spécifications](README.md)
- [SPEC-07 : amis](spec-07-amis.md)
- [SPEC-13 : parametres notifications](spec-13-parametres-notifications.md)
- [SPEC-19 : relations et invitations](spec-19-relations-et-invitations.md)
- [SPEC-24 : recherche et decouverte](spec-24-recherche-et-decouverte.md)
- [SPEC-28 : notifications centre et preferences](spec-28-notifications-centre-et-preferences.md)
