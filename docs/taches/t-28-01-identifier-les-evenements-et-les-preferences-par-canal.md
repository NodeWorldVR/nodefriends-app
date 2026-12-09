# T-28.01 — Identifier les événements et les préférences par canal

- **Fonctionnalité :** [F-28 · Centre et préférences de notifications](../fonctionnalites/f-28-notifications-centre-et-preferences.md)
- **Type :** Cadrage fonctionnel
- **Lot indicatif :** MVP interne ; canaux externes à prioriser
- **État :** Périmètre et canaux validés ; comportement du centre à préciser
- **Références :** [SPEC-28 · Centre et préférences de notifications](../specs/spec-28-notifications-centre-et-preferences.md) · [Sommaire des tâches](README.md)

## Objectif

Identifier les événements et les préférences par canal.

## Périmètre et travail

- **EF-28.1** — **Confirmé :** Les maquettes montrent une cloche dans l’en-tête et une rubrique Paramètres → Notifications où les catégories et les canaux sont distincts. Aucune page de centre d’alertes n’a été maquettée.
- **EF-28.4** — **Proposition MVP :** Une alerte interne ne constitue pas un message privé et ne modifie pas son état de lecture. Les préférences concernent chaque catégorie ; les messages et demandes restent consultables dans leurs espaces respectifs.
- **EF-28.5** — **Proposition après MVP :** Activer des alertes navigateur ou des récapitulatifs e-mail séparément des alertes internes, uniquement si les règles de consentement et de contenu sont arrêtées. L’emplacement des réglages dans la maquette ne fixe pas leur disponibilité au MVP.

**Périmètre MVP confirmé.** La cloche affiche des alertes internes à NodeFriends pour les demandes d’amis et acceptations, les nouveaux commentaires et réponses, les invitations et décisions d’adhésion aux groupes, les décisions de modération et recours, et les nouveaux messages reçus dans Messenger. Un message reçu donne une alerte distincte, sans extrait du message. La lecture de cette alerte ne change jamais l’état de lecture dans Messenger. Aucun canal e-mail ou navigateur n’est activé dans ce lot.

## Dépendances et décisions

- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-21 · Blocage et masquage](../fonctionnalites/f-21-blocage-et-masquage.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-28.1** — **Étant donné** que le membre ouvre les paramètres validés, **quand** il compare les catégories avec les réglages des canaux, **alors** les contrôles ne sont pas confondus.
- [ ] **CA-28.4** — **Étant donné** que une alerte interne correspond à un message privé non lu, **quand** le membre marque seulement l’alerte comme lue, **alors** le message reste non lu dans la conversation.
- [ ] **CA-28.5** — **Étant donné** que un canal externe est proposé sans autorisation, **quand** le membre reste sur le canal interne, **alors** l’intitulé ne présente pas le canal externe comme actif.

## Livrable attendu

Obtenir une règle produit écrite avec son périmètre, ou documenter le blocage. Mettre à jour les exigences concernées sans convertir une proposition en décision.
