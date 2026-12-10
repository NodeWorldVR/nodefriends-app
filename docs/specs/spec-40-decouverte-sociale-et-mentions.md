# SPEC-40 — Découverte sociale et mentions

**Statut :** Dossier fonctionnel ; seuls les éléments marqués « Confirmé » sont validés.

## Objectif

Cadrer l’extension vers la découverte de conversations publiques, sans la confondre avec l’amitié.

## Acteurs et préconditions

Membres connectés ; personne mentionnée ; lecteurs selon les audiences à retenir.

## Exigences fonctionnelles

- **EF-40.1** — **Confirmé.** La recherche de maquette propose des amis, groupes et publications ; « Commentaires et mentions » existe dans les réglages de notifications.
- **EF-40.2** — **Proposition MVP.** Découverte de personnes et d’espaces auxquels un membre a droit ; ne pas assimiler une suggestion de recherche à une invitation envoyée.
- **EF-40.3 — Abonnements confirmés au MVP.** Un abonnement nécessite une demande et l’acceptation du compte suivi. Il ne crée ni amitié ni droit de lecture. Les publications personnelles accessibles de ce compte peuvent alors apparaître dans les trois modes du fil chronologique. Les fonctions de groupe et de repartage conservent leurs propres règles. Amis → Abonnements est privé : demandes reçues ou envoyées, comptes suivis, abonnés ; accepter, refuser, annuler, se désabonner ou retirer un abonné. Une seule alerte interne est créée lors de la demande puis lors de son acceptation.
- **Abonnements et blocages.** Un blocage confirmé dans NodeFriends annule demandes et abonnements dans les deux sens ; le déblocage ne les recrée pas. Les blocages externes sont appliqués à la lecture par NodeWorld et les blocages confirmés par sa liste sont réconciliés. Un blocage puis déblocage fait uniquement hors NodeFriends, sans événement ou état intermédiaire observé, ne peut pas être reconstitué.
- **Sujets/mots-dièse :** retenus au MVP, parcours à définir. Les fils publics et la recommandation ne sont pas inclus par cette décision.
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
- [x] **CA-40.4** — Un suivi accepté ajoute uniquement le contenu autorisé et peut cesser sans retirer une amitié ; un blocage ne laisse aucun suivi local réactivable.

## Points à valider

- Parcours de découverte par sujet ou mot-dièse ; ne pas assimiler un sujet à un abonnement à un compte.

## Références

- [Sommaire des spécifications](README.md)
- [SPEC-07 : amis](spec-07-amis.md)
- [SPEC-13 : parametres notifications](spec-13-parametres-notifications.md)
- [SPEC-19 : relations et invitations](spec-19-relations-et-invitations.md)
- [SPEC-24 : recherche et decouverte](spec-24-recherche-et-decouverte.md)
- [SPEC-28 : notifications centre et preferences](spec-28-notifications-centre-et-preferences.md)
