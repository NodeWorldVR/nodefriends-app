# T-38.02 — Définir le suivi des actions de modération sensibles

- **Fonctionnalité :** [F-38 · Rôles, exploitation et suivi des actions sensibles](../fonctionnalites/f-38-roles-et-exploitation.md)
- **Type :** Cadrage fonctionnel
- **Lot indicatif :** Socle de confiance avant ouverture
- **État :** À cadrer ; ne vaut pas autorisation de trancher
- **Références :** [SPEC-38 · Rôles, exploitation et suivi des actions sensibles](../specs/spec-38-roles-et-exploitation.md) · [Sommaire des tâches](README.md)

## Objectif

Définir le suivi des actions de modération sensibles.

## Périmètre et travail

- **EF-38.2** — **Proposition MVP.** Pour une action sensible acceptée, les personnes habilitées peuvent distinguer l’objet, l’auteur de l’action, la raison et le résultat. Ce suivi n’est pas un flux public.
- **EF-38.3** — **Proposition MVP.** Prévoir un responsable identifiable pour les signalements et un moyen de corriger une erreur de décision après revue, sans supposer un volume d’équipe ni une astreinte.

## Dépendances et décisions

- [F-26 · Groupes, adhésion et rôles](../fonctionnalites/f-26-groupes-adhesion-et-roles.md)
- [F-30 · Modération et recours](../fonctionnalites/f-30-moderation-et-recours.md)
- [A-08 · Qui modère, avec quels pouvoirs et quel recours ?](./t-00-08-faire-valider-a-08-qui-modere-avec-quels-pouvoirs-et-quel-recours.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-38.3** — Quand une décision sensible échoue, alors elle ne figure pas comme appliquée (proposition).
- [ ] **CA-38.4** — Quand un membre ordinaire consulte le réseau, alors le suivi interne de la modération n’est pas visible (proposition).

## Livrable attendu

Obtenir une règle produit écrite avec son périmètre, ou documenter le blocage. Mettre à jour les exigences concernées sans convertir une proposition en décision.
