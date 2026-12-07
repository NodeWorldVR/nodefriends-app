# T-30.03 — Prévoir le réexamen selon la politique retenue et vérifier les droits

- **Fonctionnalité :** [F-30 · Modération et recours](../fonctionnalites/f-30-moderation-et-recours.md)
- **Type :** Recette / consolidation
- **Lot indicatif :** MVP public proposé puis recours approfondi
- **État :** À préparer ; effets finaux à confirmer via les arbitrages liés
- **Références :** [SPEC-30 · Modération et recours](../specs/spec-30-moderation-et-recours.md) · [Sommaire des tâches](README.md)

## Objectif

Prévoir le réexamen selon la politique retenue et vérifier les droits.

## Périmètre et travail

- **EF-30.4** — **Proposition MVP :** Conserver un historique de décisions accessible aux personnes habilitées, sans exposer l’identité du déclarant ou les éléments internes au membre visé. Les informations communicables et le moment de notification restent à valider.
- **EF-30.5** — **Proposition après MVP :** Permettre au membre habilité à contester de soumettre un recours lié à une décision existante. Distinguer maintien, révision et rétablissement ; ne jamais élargir une audience préexistante lorsque le contenu est rétabli.

## Dépendances et décisions

- [F-29 · Signalements](../fonctionnalites/f-29-signalements.md)
- [A-08 · Qui modère, avec quels pouvoirs et quel recours ?](./t-00-08-faire-valider-a-08-qui-modere-avec-quels-pouvoirs-et-quel-recours.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-30.4** — **Étant donné** que une mesure vise un post précis, **quand** elle est confirmée, **alors** les autres posts et le compte ne sont pas modifiés par extension implicite.
- [ ] **CA-30.5** — **Étant donné** que un membre reçoit une information communicable sur la mesure, **quand** il consulte le motif, **alors** l’identité du déclarant et les notes internes ne sont pas affichées.
- [ ] **CA-30.6** — **Étant donné** que un post réservé aux amis a été retiré puis rétabli après recours, **quand** un non-ami tente de l’ouvrir, **alors** l’accès reste refusé.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
