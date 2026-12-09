# T-28.02 — Présenter le centre d’alertes et les liens encore autorisés

- **Fonctionnalité :** [F-28 · Centre et préférences de notifications](../fonctionnalites/f-28-notifications-centre-et-preferences.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** MVP interne ; canaux externes à prioriser
- **État :** À faire, dans le périmètre et le lot retenus
- **Références :** [SPEC-28 · Centre et préférences de notifications](../specs/spec-28-notifications-centre-et-preferences.md) · [Sommaire des tâches](README.md)

## Objectif

Présenter le centre d’alertes et les liens encore autorisés.

## Périmètre et travail

- **EF-28.2** — **Proposition MVP :** Le centre présente les alertes dans un ordre explicite, distingue lu et non lu et permet de marquer une alerte comme lue sans ouvrir le contenu.
- **EF-28.3** — **Proposition MVP :** Si une alerte ouvre une destination, les droits sont réévalués au moment de l’ouverture. Une alerte devenue inaccessible n’affiche plus d’extrait sensible et offre un retour au centre.
- **EF-28.4** — **Proposition MVP :** Une alerte interne ne constitue pas un message privé et ne modifie pas son état de lecture. Les préférences concernent chaque catégorie ; les messages et demandes restent consultables dans leurs espaces respectifs.

**Périmètre MVP confirmé.** La cloche affiche des alertes internes à NodeFriends pour les demandes d’amis et acceptations, les nouveaux commentaires et réponses, les invitations et décisions d’adhésion aux groupes, les décisions de modération et recours, et les nouveaux messages reçus dans Messenger. Un message reçu donne une alerte distincte, sans extrait du message. La lecture de cette alerte ne change jamais l’état de lecture dans Messenger. Aucun canal e-mail ou navigateur n’est activé dans ce lot.

## Dépendances et décisions

- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-21 · Blocage et masquage](../fonctionnalites/f-21-blocage-et-masquage.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-28.2** — **Étant donné** que le centre MVP contient deux alertes non lues, **quand** le membre marque la première comme lue, **alors** la seconde reste non lue.
- [ ] **CA-28.3** — **Étant donné** que une ancienne alerte concerne un post devenu privé, **quand** son destinataire l’ouvre sans droit actuel, **alors** aucun texte, auteur masqué ou média de ce post ne lui est révélé.
- [ ] **CA-28.4** — **Étant donné** que une alerte interne correspond à un message privé non lu, **quand** le membre marque seulement l’alerte comme lue, **alors** le message reste non lu dans la conversation.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
