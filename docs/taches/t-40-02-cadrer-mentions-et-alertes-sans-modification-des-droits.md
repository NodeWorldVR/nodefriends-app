# T-40.02 — Cadrer mentions et alertes sans modification des droits

- **Fonctionnalité :** [F-40 · Découverte sociale et mentions](../fonctionnalites/f-40-decouverte-sociale-et-mentions.md)
- **Type :** Cadrage fonctionnel
- **Lot indicatif :** MVP pour la découverte ; extensions non retenues par défaut
- **État :** Vérifié en SSR local, avec NodeWorld simulé
- **Références :** [SPEC-40 · Découverte sociale et mentions](../specs/spec-40-decouverte-sociale-et-mentions.md) · [Sommaire des tâches](README.md)

## Objectif

Cadrer mentions et alertes sans modification des droits.

## Périmètre et travail

- **EF-40.1** — **Confirmé.** La recherche de maquette propose des amis, groupes et publications ; « Commentaires et mentions » existe dans les réglages de notifications.
- **EF-40.3** — **Proposition après MVP.** Suivre un compte sans amitié, sujets ou mots-dièse, fils publics et diffusion recommandée à étudier comme fonctions distinctes.
- **EF-40.4** — **Confirmé.** Les mentions `@pseudo` dans les publications et commentaires peuvent déclencher une alerte interne à l’envoi initial, pour un membre qui peut déjà lire le contenu, même s’il n’est pas ami. À la prochaine activité du destinataire, NodeFriends vérifie les droits de ce compte avant d’afficher ou de compter l’alerte. Modifier le texte n’envoie pas d’alerte. Ni la mention ni son alerte ne modifient l’audience.

## Dépendances et décisions

- [F-19 · Relations et invitations entre membres](../fonctionnalites/f-19-relations-et-invitations.md)
- [F-24 · Recherche et découverte](../fonctionnalites/f-24-recherche-et-decouverte.md)
- [F-28 · Centre et préférences de notifications](../fonctionnalites/f-28-notifications-centre-et-preferences.md)
- [A-03 · Que doit faire un blocage ?](./t-00-03-faire-valider-a-03-que-doit-faire-un-blocage.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-40.2** — Quand une personne est mentionnée dans un post auquel elle n’a pas accès, alors la mention ne lui accorde pas l’accès (proposition).
- [x] **CA-40.3** — Quand un contenu mentionné devient inaccessible, alors l’ouverture d’une alerte ne montre pas le contenu masqué (proposition).

Une réponse temporaire de NodeWorld (panne ou limite de débit) ne fait ni apparaître ni disparaître définitivement une mention en attente. L’entrée reste invisible jusqu’à la prochaine activité où les droits sont vérifiables. Un refus confirmé retire l’entrée. Playwright vérifie un compteur à zéro pendant la panne et une seule mention après rétablissement.

## Livrable attendu

[Recette Playwright](../../tests/e2e-db/notifications.spec.ts) : attente invisible, autorisation du destinataire, aucune alerte après édition, pas de doublon avec une alerte de commentaire, et accès revérifié à l’ouverture.
