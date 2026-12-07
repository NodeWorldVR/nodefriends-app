# SPEC-30 — Modération et recours

**Statut :** Les mentions « Confirmé » reprennent une demande ou une maquette validée. Les propositions et critères associés restent à valider avant implémentation.

## Objectif

Organiser l’examen des signalements et les suites données sans confondre une allégation, une décision et un éventuel recours.

## Acteurs et préconditions

- Membre déclarant ; membre ou auteur visé ; personne habilitée à examiner un dossier ; personne habilitée au recours si ce parcours est retenu.
- Les fonctions de modération ne figurent pas dans les maquettes validées.

## Exigences fonctionnelles

- **EF-30.1** — **Proposition MVP :** Seule une personne habilitée peut consulter la file de dossiers et exercer les actions explicitement autorisées pour son périmètre. Un rôle de modération de groupe n’ouvre pas par défaut les dossiers globaux ou privés.
- **EF-30.2** — **Proposition MVP :** Distinguer correctement dossier reçu, dossier en examen et dossier statué. Une personne habilitée peut clore sans action, ou appliquer une mesure prévue par la politique produit avec un motif compréhensible.
- **EF-30.3** — **Proposition MVP :** Une décision précise sa cible et sa portée avant confirmation. La mesure concernant une publication n’étend pas silencieusement ses effets au compte ni aux autres publications.
- **EF-30.4** — **Proposition MVP :** Conserver un historique de décisions accessible aux personnes habilitées, sans exposer l’identité du déclarant ou les éléments internes au membre visé. Les informations communicables et le moment de notification restent à valider.
- **EF-30.5** — **Proposition après MVP :** Permettre au membre habilité à contester de soumettre un recours lié à une décision existante. Distinguer maintien, révision et rétablissement ; ne jamais élargir une audience préexistante lorsque le contenu est rétabli.

## Parcours principaux

1. Une personne habilitée ouvre un signalement reçu, examine les éléments autorisés puis choisit « Clore sans action » ou une mesure explicitement autorisée.
2. Après la confirmation d’une mesure, le dossier affiche la décision motivée. Si les paramètres et la procédure le prévoient, la personne visée reçoit une explication distincte de l’historique interne.
3. Après MVP si retenu : un recours est instruit, puis la mesure est maintenue ou révisée avec un résultat identifiable.

## États et cas limites

| État proposé | Action possible | Résultat fonctionnel |
| --- | --- | --- |
| Reçu | Prendre en examen | En examen ; aucune sanction implicite |
| En examen | Clore sans action | Statué sans mesure |
| En examen | Confirmer une mesure autorisée | Statué avec mesure et portée identifiables |
| Statué | Réexaminer ou recevoir un recours si autorisé | Parcours distinct ; pas d’annulation implicite |
| Mesure révisée | Rétablir l’objet si autorisé | Droits et audience d’origine toujours appliqués |

## Critères d’acceptation

- [ ] **CA-30.1** (EF-30.1) — **Étant donné** que une personne membre ordinaire est connectée, **quand** elle ouvre ou recherche un dossier interne, **alors** elle n’obtient ni l’existence du dossier ni son contenu.
- [ ] **CA-30.2** (EF-30.1) — **Étant donné** que un modérateur agit sur un groupe sans mandat global, **quand** il cherche un autre dossier hors groupe, **alors** aucune donnée hors périmètre n’est exposée.
- [ ] **CA-30.3** (EF-30.2) — **Étant donné** que un dossier est clos sans action, **quand** un lecteur autorisé consulte la publication, **alors** son accès ne change pas à cause de cette clôture.
- [ ] **CA-30.4** (EF-30.3) — **Étant donné** que une mesure vise un post précis, **quand** elle est confirmée, **alors** les autres posts et le compte ne sont pas modifiés par extension implicite.
- [ ] **CA-30.5** (EF-30.4) — **Étant donné** que un membre reçoit une information communicable sur la mesure, **quand** il consulte le motif, **alors** l’identité du déclarant et les notes internes ne sont pas affichées.
- [ ] **CA-30.6** (EF-30.5) — **Étant donné** que un post réservé aux amis a été retiré puis rétabli après recours, **quand** un non-ami tente de l’ouvrir, **alors** l’accès reste refusé.

## Points à valider

- Bloqué par arbitrage : règles du service, catégories de mesures, acteurs habilités, distinction groupe/global et traitement des situations urgentes.
- Bloqué par arbitrage : contenu des avis, conservation des éléments, procédure et délais de recours, habilitation de réexamen.

## Références

- [Sommaire des spécifications](README.md)
- [Signalements](spec-29-signalements.md)
- [Groupes](spec-08-groupes.md)
- [Confidentialité](spec-12-parametres-confidentialite.md)
