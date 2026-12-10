# SPEC-30 — Modération et recours

**Statut :** Les mentions « Confirmé » reprennent une demande ou une maquette validée. Les propositions et critères associés restent à valider avant implémentation.

## Objectif

Organiser l’examen des signalements et les suites données sans confondre une allégation, une décision et un éventuel recours.

## Acteurs et préconditions

- Membre déclarant ; membre ou auteur visé ; personne habilitée à examiner un dossier ; personne habilitée au recours si ce parcours est retenu.
- Les fonctions de modération ne figurent pas dans les maquettes validées.

## Exigences fonctionnelles

- **EF-30.1** — **Confirmé.** Modération humaine au MVP. Les responsables de groupe peuvent retirer le contenu de leur propre groupe ; l’équipe NodeFriends traite le hors-groupe et les situations graves, et elle seule peut suspendre l’accès à NodeFriends. Une suspension NodeFriends n’est pas une sanction d’accès au jeu VR.
- **EF-30.2** — **Proposition MVP :** Distinguer correctement dossier reçu, dossier en examen et dossier statué. Une personne habilitée peut clore sans action, ou appliquer une mesure prévue par la politique produit avec un motif compréhensible.
- **EF-30.3** — **Proposition MVP :** Une décision précise sa cible et sa portée avant confirmation. La mesure concernant une publication n’étend pas silencieusement ses effets au compte ni aux autres publications.
- **EF-30.4** — **Proposition MVP :** Conserver un historique de décisions accessible aux personnes habilitées, sans exposer l’identité du déclarant ou les éléments internes au membre visé. Les informations communicables et le moment de notification restent à valider.
- **EF-30.5** — **Confirmé.** Recours simple au MVP. Le membre visé peut contester la décision via un parcours accessible, sans que le signalant soit révélé. Les modalités précises de revue et de restitution restent à définir.

**Routage MVP confirmé.** Le responsable traite uniquement les signalements ordinaires visant une publication, un média ou un commentaire de son propre groupe. La file NodeFriends reçoit les signalements hors groupe, les groupes signalés en tant que tels, les messages privés, ainsi que tout cas marqué « Violence ou menaces », « Sexualisation d’enfants » ou « Mise en danger de mineurs ». Un responsable peut transmettre un dossier de sa file à l’équipe NodeFriends ; il sort alors de la file du groupe. Le transfert ne modifie ni le contenu ni son audience.

**Mesures MVP confirmées.** Une décision motivée et confirmée peut classer sans suite, masquer de façon réversible uniquement la publication, le média ou le commentaire visé, ou suspendre localement le compte identifié. Les responsables ne masquent que dans leur groupe ; l’équipe NodeFriends seule peut suspendre et lever une suspension. Une suspension est temporaire (durée choisie) ou sans échéance, jusqu’à levée manuelle. Ni l’accès VR, ni le compte NodeWorld, ni les autres contenus ne sont modifiés par extension.

**Recours MVP confirmé.** Le membre visé dispose de 30 jours à compter de la décision pour déposer un seul recours dans NodeFriends, depuis l’état du compte. L’équipe NodeFriends le réexamine : une autre personne que l’auteur de la décision initiale, distincte du membre visé, motive le maintien ou l’annulation. Le recours ne suspend pas la mesure ; une suspension temporaire peut expirer entre-temps. Un rétablissement enlève seulement le masquage de cette décision, sans modifier l’audience d’origine ni les autres mesures.

## Parcours principaux

1. Une personne habilitée ouvre un dossier, vérifie la cible et applique une mesure motivée, ou transmet le dossier si son rôle le permet. Le suivi des recours reste à raccorder.
2. Après la confirmation d’une mesure, le dossier affiche la décision motivée. Si les paramètres et la procédure le prévoient, la personne visée reçoit une explication distincte de l’historique interne.
3. Dans l’onglet Recours de la file NodeFriends, un autre modérateur confirme ou annule la mesure. La décision et son motif sont visibles du seul membre concerné. Sans recours, clôture à l’échéance ; sinon, clôture au prononcé du réexamen.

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
- [ ] **CA-30.7** — Étant donné un responsable de groupe et un cas hors de son groupe, quand il tente de retirer le contenu ou de suspendre l’accès d’un compte, alors son rôle ne le permet pas ; seule l’équipe NodeFriends peut suspendre l’accès à NodeFriends.
- [ ] **CA-30.8** — Étant donné une mesure notifiée contestable, quand le membre ouvre le recours, alors il peut contester sans voir l’identité de la personne qui a signalé.

## Points à valider

- Règles du service et alertes hors écran d’état du compte.
- Rétention générale des dossiers hors extraits Messenger. Les extraits Messenger sont effacés du dossier courant 30 jours après clôture définitive. Les extraits déjà joints et archivés lors d’une action restent un an à compter de cette action dans le [journal séparé](spec-38-roles-et-exploitation.md), accessible uniquement à l’équipe de plateforme.


## Références

- [Sommaire des spécifications](README.md)
- [Signalements](spec-29-signalements.md)
- [Groupes](spec-08-groupes.md)
- [Confidentialité](spec-12-parametres-confidentialite.md)
- [ADR-018 — Groupes et modération](../adrs/adr-018-groupes-et-moderation.md)
