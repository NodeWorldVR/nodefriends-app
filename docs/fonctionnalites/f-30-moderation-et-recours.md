# F-30 — Modération et recours

- **Lot indicatif :** Modération humaine et recours simple au MVP
- **État :** Files, décisions, recours et maintenance de clôture raccordés et vérifiés localement.
- **Source de vérité :** [SPEC-30 · Modération et recours](../specs/spec-30-moderation-et-recours.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Organiser l’examen des signalements et les suites données sans confondre une allégation, une décision et un éventuel recours.

## Acteurs et contexte

- Membre déclarant ; membre ou auteur visé ; personne habilitée à examiner un dossier ; personne habilitée au recours si ce parcours est retenu.
- Les fonctions de modération ne figurent pas dans les maquettes validées.

## Périmètre fonctionnel et niveau de validation

- **EF-30.1** — **Confirmé sur la répartition.** Modération humaine ; le responsable peut retirer du contenu dans son groupe. L’équipe NodeFriends traite le hors-groupe et le grave, et seule peut suspendre l’accès NodeFriends.
- **EF-30.2** — **Proposition MVP :** Distinguer correctement dossier reçu, dossier en examen et dossier statué. Une personne habilitée peut clore sans action, ou appliquer une mesure prévue par la politique produit avec un motif compréhensible.
- **EF-30.3** — **Proposition MVP :** Une décision précise sa cible et sa portée avant confirmation. La mesure concernant une publication n’étend pas silencieusement ses effets au compte ni aux autres publications.
- **EF-30.4** — **Proposition MVP :** Conserver un historique de décisions accessible aux personnes habilitées, sans exposer l’identité du déclarant ou les éléments internes au membre visé. Les informations communicables et le moment de notification restent à valider.
- **EF-30.5** — **Confirmé au MVP.** Un recours simple lié à une décision est possible, sans révéler le signalant. Le délai est de 30 jours, le réexamen est indépendant et le rétablissement conserve les droits initiaux.

> **Arbitrage produit validé.** Modération humaine et recours simple au MVP sans révéler le signalant. Les responsables retirent des contenus dans leur groupe ; l’équipe NodeFriends traite le hors-groupe ou le grave, et seule peut suspendre l’accès **NodeFriends**, sans suspendre le compte NodeWorld VR.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

**Routage MVP confirmé.** Le responsable traite uniquement les signalements ordinaires visant une publication, un média ou un commentaire de son propre groupe. La file NodeFriends reçoit les signalements hors groupe, les groupes signalés en tant que tels, les messages privés, ainsi que tout cas marqué « Violence ou menaces », « Sexualisation d’enfants » ou « Mise en danger de mineurs ». Un responsable peut transmettre un dossier de sa file à l’équipe NodeFriends ; il sort alors de la file du groupe. Le transfert ne modifie ni le contenu ni son audience.

**Mesures MVP confirmées.** Une décision motivée et confirmée peut classer sans suite, masquer de façon réversible uniquement la publication, le média ou le commentaire visé, ou suspendre localement le compte identifié. Les responsables ne masquent que dans leur groupe ; l’équipe NodeFriends seule peut suspendre et lever une suspension. Une suspension est temporaire (durée choisie) ou sans échéance, jusqu’à levée manuelle. Ni l’accès VR, ni le compte NodeWorld, ni les autres contenus ne sont modifiés par extension.

**Recours MVP confirmé.** Le membre visé dispose de 30 jours à compter de la décision pour déposer un seul recours dans NodeFriends, depuis l’état du compte. L’équipe NodeFriends le réexamine : une autre personne que l’auteur de la décision initiale, distincte du membre visé, motive le maintien ou l’annulation. Le recours ne suspend pas la mesure ; une suspension temporaire peut expirer entre-temps. Un rétablissement enlève seulement le masquage de cette décision, sans modifier l’audience d’origine ni les autres mesures.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-30.01](../taches/t-30-01-donner-aux-personnes-habilitees-un-parcours-de-revue.md) | Donner aux personnes habilitées un parcours de revue | Cadrage et réalisation |
| [T-30.02](../taches/t-30-02-appliquer-une-decision-motivee-et-controler-son-effet-visible.md) | Appliquer une décision motivée et contrôler son effet visible | Réalisation / intégration |
| [T-30.03](../taches/t-30-03-prevoir-le-reexamen-selon-la-politique-retenue-et-verifier-les-droits.md) | Prévoir le réexamen selon la politique retenue et vérifier les droits | Recette / consolidation |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- [F-29 · Signalements](f-29-signalements.md)

**Décisions liées :** [A-08](../taches/t-00-08-faire-valider-a-08-qui-modere-avec-quels-pouvoirs-et-quel-recours.md), [A-12](../taches/t-00-12-faire-valider-a-12-quels-roles-et-publics-pour-la-premiere-ouverture.md)

- Bloqué par arbitrage : règles détaillées, gravité et procédures, avis, conservation, habilitations, délais et mécanismes concrets du recours simple.

## Validation de la fonctionnalité

- [ ] **CA-30.1** — **Étant donné** que une personne membre ordinaire est connectée, **quand** elle ouvre ou recherche un dossier interne, **alors** elle n’obtient ni l’existence du dossier ni son contenu.
- [ ] **CA-30.2** — **Étant donné** que un modérateur agit sur un groupe sans mandat global, **quand** il cherche un autre dossier hors groupe, **alors** aucune donnée hors périmètre n’est exposée.
- [ ] **CA-30.3** — **Étant donné** que un dossier est clos sans action, **quand** un lecteur autorisé consulte la publication, **alors** son accès ne change pas à cause de cette clôture.
- [ ] **CA-30.4** — **Étant donné** que une mesure vise un post précis, **quand** elle est confirmée, **alors** les autres posts et le compte ne sont pas modifiés par extension implicite.
- [ ] **CA-30.5** — **Étant donné** que un membre reçoit une information communicable sur la mesure, **quand** il consulte le motif, **alors** l’identité du déclarant et les notes internes ne sont pas affichées.
- [ ] **CA-30.6** — **Étant donné** que un post réservé aux amis a été retiré puis rétabli après recours, **quand** un non-ami tente de l’ouvrir, **alors** l’accès reste refusé.

**Recette des arbitrages validés (complément de cette vue) :**

- [ ] Au MVP, un recours simple est possible sans dévoiler le signalant ; un responsable de groupe ne peut pas suspendre un accès NodeFriends.

## Maquettes et références

- [Index des 22 maquettes](../maquettes/README.md)
- [ADR-018](../adrs/adr-018-groupes-et-moderation.md)
