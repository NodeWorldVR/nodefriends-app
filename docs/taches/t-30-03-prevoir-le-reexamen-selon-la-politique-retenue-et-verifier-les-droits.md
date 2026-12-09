# T-30.03 — Prévoir le réexamen selon la politique retenue et vérifier les droits

- **Fonctionnalité :** [F-30 · Modération et recours](../fonctionnalites/f-30-moderation-et-recours.md)
- **Type :** Recette / consolidation
- **Lot indicatif :** MVP : modération humaine et recours simple
- **État :** Parcours, autorisations, échéance et purge vérifiés localement
- **Références :** [SPEC-30 · Modération et recours](../specs/spec-30-moderation-et-recours.md) · [Sommaire des tâches](README.md)

## Objectif

Prévoir le réexamen selon la politique retenue et vérifier les droits.

## Périmètre et travail

- **EF-30.4** — **Proposition MVP :** Conserver un historique de décisions accessible aux personnes habilitées, sans exposer l’identité du déclarant ou les éléments internes au membre visé. Les informations communicables et le moment de notification restent à valider.
- **EF-30.5** — **Confirmé dès le MVP :** Permettre au membre habilité à contester de soumettre un recours lié à une décision existante. Distinguer maintien, révision et rétablissement ; ne jamais élargir une audience préexistante lorsque le contenu est rétabli.

- Décision appliquée : Prévoir un recours simple dès le MVP sans révéler le signalant ; ne pas fixer ici son canal ou son délai.

**Recours MVP confirmé.** Le membre visé dispose de 30 jours à compter de la décision pour déposer un seul recours dans NodeFriends, depuis l’état du compte. L’équipe NodeFriends le réexamine : une autre personne que l’auteur de la décision initiale, distincte du membre visé, motive le maintien ou l’annulation. Le recours ne suspend pas la mesure ; une suspension temporaire peut expirer entre-temps. Un rétablissement enlève seulement le masquage de cette décision, sans modifier l’audience d’origine ni les autres mesures.

Le serveur clôt les dossiers non contestés à l’échéance, et les dossiers contestés au prononcé du réexamen. Après clôture définitive, il purge les extraits Messenger à J+30 : la routine démarre au premier accès au serveur configuré, puis tourne chaque minute tant qu’il reste actif et rattrape le retard après un arrêt.

## Dépendances et décisions

- [ADR-018](../adrs/adr-018-groupes-et-moderation.md)

- [F-29 · Signalements](../fonctionnalites/f-29-signalements.md)
- [A-08 · Qui modère, avec quels pouvoirs et quel recours ?](./t-00-08-faire-valider-a-08-qui-modere-avec-quels-pouvoirs-et-quel-recours.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-30.4** — **Étant donné** que une mesure vise un post précis, **quand** elle est confirmée, **alors** les autres posts et le compte ne sont pas modifiés par extension implicite.
- [x] **CA-30.5** — **Étant donné** que un membre reçoit une information communicable sur la mesure, **quand** il consulte le motif, **alors** l’identité du déclarant et les notes internes ne sont pas affichées.
- [x] **CA-30.6** — **Étant donné** que un post réservé aux amis a été retiré puis rétabli après recours, **quand** un non-ami tente de l’ouvrir, **alors** l’accès reste refusé.

- [ ] **Recette de l’arbitrage** — Une personne concernée peut contester une décision ; elle ne voit pas l’identité du signalant.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
