# T-30.02 — Appliquer une décision motivée et contrôler son effet visible

- **Fonctionnalité :** [F-30 · Modération et recours](../fonctionnalites/f-30-moderation-et-recours.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** MVP : modération humaine et recours simple
- **État :** Mesures et contrôles vérifiés localement ; recours et rétablissement à raccorder
- **Références :** [SPEC-30 · Modération et recours](../specs/spec-30-moderation-et-recours.md) · [Sommaire des tâches](README.md)

## Objectif

Appliquer une décision motivée et contrôler son effet visible.

## Périmètre et travail

- **EF-30.2** — **Proposition MVP :** Distinguer correctement dossier reçu, dossier en examen et dossier statué. Une personne habilitée peut clore sans action, ou appliquer une mesure prévue par la politique produit avec un motif compréhensible.
- **EF-30.3** — **Proposition MVP :** Une décision précise sa cible et sa portée avant confirmation. La mesure concernant une publication n’étend pas silencieusement ses effets au compte ni aux autres publications.
- **EF-30.4** — **Proposition MVP :** Conserver un historique de décisions accessible aux personnes habilitées, sans exposer l’identité du déclarant ou les éléments internes au membre visé. Les informations communicables et le moment de notification restent à valider.

- Décision appliquée : Distinguer retrait de contenu par un responsable dans son groupe et suspension d’accès NodeFriends réservée à l’équipe NodeFriends.

**Mesures MVP confirmées.** Une décision motivée et confirmée peut classer sans suite, masquer de façon réversible uniquement la publication, le média ou le commentaire visé, ou suspendre localement le compte identifié. Les responsables ne masquent que dans leur groupe ; l’équipe NodeFriends seule peut suspendre et lever une suspension. Une suspension est temporaire (durée choisie) ou sans échéance, jusqu’à levée manuelle. Ni l’accès VR, ni le compte NodeWorld, ni les autres contenus ne sont modifiés par extension.

L’écran d’état d’une suspension est réservé au membre visé. Il contient le motif et la durée, jamais le dossier interne. Le masquage conserve l’original ; le parcours autorisé de rétablissement sera raccordé avec le recours, sans changer l’audience originale.

## Dépendances et décisions

- [ADR-018](../adrs/adr-018-groupes-et-moderation.md)

- [F-29 · Signalements](../fonctionnalites/f-29-signalements.md)
- [A-08 · Qui modère, avec quels pouvoirs et quel recours ?](./t-00-08-faire-valider-a-08-qui-modere-avec-quels-pouvoirs-et-quel-recours.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-30.3** — **Étant donné** que un dossier est clos sans action, **quand** un lecteur autorisé consulte la publication, **alors** son accès ne change pas à cause de cette clôture.
- [x] **CA-30.4** — **Étant donné** que une mesure vise un post précis, **quand** elle est confirmée, **alors** les autres posts et le compte ne sont pas modifiés par extension implicite.
- [ ] **CA-30.5** — **Étant donné** que un membre reçoit une information communicable sur la mesure, **quand** il consulte le motif, **alors** l’identité du déclarant et les notes internes ne sont pas affichées.

- [ ] **Recette de l’arbitrage** — Suspendre via le rôle autorisé et vérifier que le jeu NodeWorld VR n’est pas suspendu par cette seule décision.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
