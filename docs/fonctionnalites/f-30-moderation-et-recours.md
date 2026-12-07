# F-30 — Modération et recours

- **Lot indicatif :** MVP public proposé puis recours approfondi
- **État :** Non commencé dans le projet documentaire ; décisions non confirmées à traiter séparément.
- **Source de vérité :** [SPEC-30 · Modération et recours](../specs/spec-30-moderation-et-recours.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Organiser l’examen des signalements et les suites données sans confondre une allégation, une décision et un éventuel recours.

## Acteurs et contexte

- Membre déclarant ; membre ou auteur visé ; personne habilitée à examiner un dossier ; personne habilitée au recours si ce parcours est retenu.
- Les fonctions de modération ne figurent pas dans les maquettes validées.

## Périmètre fonctionnel et niveau de validation

- **EF-30.1** — **Proposition MVP :** Seule une personne habilitée peut consulter la file de dossiers et exercer les actions explicitement autorisées pour son périmètre. Un rôle de modération de groupe n’ouvre pas par défaut les dossiers globaux ou privés.
- **EF-30.2** — **Proposition MVP :** Distinguer correctement dossier reçu, dossier en examen et dossier statué. Une personne habilitée peut clore sans action, ou appliquer une mesure prévue par la politique produit avec un motif compréhensible.
- **EF-30.3** — **Proposition MVP :** Une décision précise sa cible et sa portée avant confirmation. La mesure concernant une publication n’étend pas silencieusement ses effets au compte ni aux autres publications.
- **EF-30.4** — **Proposition MVP :** Conserver un historique de décisions accessible aux personnes habilitées, sans exposer l’identité du déclarant ou les éléments internes au membre visé. Les informations communicables et le moment de notification restent à valider.
- **EF-30.5** — **Proposition après MVP :** Permettre au membre habilité à contester de soumettre un recours lié à une décision existante. Distinguer maintien, révision et rétablissement ; ne jamais élargir une audience préexistante lorsque le contenu est rétabli.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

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

- Bloqué par arbitrage : règles du service, catégories de mesures, acteurs habilités, distinction groupe/global et traitement des situations urgentes.
- Bloqué par arbitrage : contenu des avis, conservation des éléments, procédure et délais de recours, habilitation de réexamen.

## Validation de la fonctionnalité

- [ ] **CA-30.1** — **Étant donné** que une personne membre ordinaire est connectée, **quand** elle ouvre ou recherche un dossier interne, **alors** elle n’obtient ni l’existence du dossier ni son contenu.
- [ ] **CA-30.2** — **Étant donné** que un modérateur agit sur un groupe sans mandat global, **quand** il cherche un autre dossier hors groupe, **alors** aucune donnée hors périmètre n’est exposée.
- [ ] **CA-30.3** — **Étant donné** que un dossier est clos sans action, **quand** un lecteur autorisé consulte la publication, **alors** son accès ne change pas à cause de cette clôture.
- [ ] **CA-30.4** — **Étant donné** que une mesure vise un post précis, **quand** elle est confirmée, **alors** les autres posts et le compte ne sont pas modifiés par extension implicite.
- [ ] **CA-30.5** — **Étant donné** que un membre reçoit une information communicable sur la mesure, **quand** il consulte le motif, **alors** l’identité du déclarant et les notes internes ne sont pas affichées.
- [ ] **CA-30.6** — **Étant donné** que un post réservé aux amis a été retiré puis rétabli après recours, **quand** un non-ami tente de l’ouvrir, **alors** l’accès reste refusé.

## Maquettes et références

- [Index des 22 maquettes](../maquettes/README.md)
