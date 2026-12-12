# F-37 — Première utilisation et démarrage à vide

- **Lot indicatif :** Socle bêta sur invitation
- **État :** Non commencé dans le projet documentaire ; décisions non confirmées à traiter séparément.
- **Source de vérité :** [SPEC-37 · Première utilisation et démarrage à vide](../specs/spec-37-parcours-de-demarrage.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Rendre l’arrivée d’un nouveau membre compréhensible même sans réseau ni contenu.

## Acteurs et contexte

Visiteur se rendant à l’inscription ; nouveau membre ; membre qui revient après avoir ignoré une étape.

## Périmètre fonctionnel et niveau de validation

- **EF-37.1** — **Confirmé.** L’accès bêta NodeFriends est sur invitation via le compte commun, y compris quand celui-ci attend encore l’accès au jeu VR. L’invitation ne débloque pas le jeu.
- **EF-37.2** — **Proposition MVP.** Le membre peut accéder à un premier fil utile même sans amis ni groupes. Présenter des entrées vers ses premières actions autorisées, par exemple créer un post ou chercher une personne.
- **EF-37.3** — **Proposition MVP.** Ne pas bloquer l’usage du réseau derrière une permission navigateur facultative, un import de contacts ou le téléchargement du modèle IA.
- **EF-37.4** — **Proposition après MVP.** Un accompagnement ou des suggestions personnalisées peuvent être étudiés ; pas d’import de carnet ni de recommandations imposées.

> **Arbitrage produit validé.** Bêta sur invitation NodeFriends, y compris pour un compte commun encore en attente du jeu VR. L’invitation ne lève pas cette attente ; un canal d’aide identifié est proposé, modalités à fixer.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

**Décision validée.** La première connexion membre ouvre un écran de bienvenue séparé avec **Aller au fil d’actualité**. Si un lien a été demandé et reste autorisé, proposer aussi **Reprendre le lien**. Les connexions suivantes ouvrent directement le lien autorisé, sinon le fil.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-37.01](../taches/t-37-01-definir-la-destination-apres-le-premier-acces.md) | Définir la destination après le premier accès | Cadrage fonctionnel |
| [T-37.02](../taches/t-37-02-concevoir-un-demarrage-utile-sans-amis-ni-publications.md) | Concevoir un démarrage utile sans amis ni publications | Réalisation / intégration |
| [T-37.03](../taches/t-37-03-verifier-le-refus-des-permissions-facultatives-sans-blocage.md) | Vérifier le refus des permissions facultatives sans blocage | Recette |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- [F-16 · Inscription et accès](f-16-inscription-et-acces.md)
- [F-19 · Relations et invitations entre membres](f-19-relations-et-invitations.md)

**Décisions liées :** [A-02](../taches/t-00-02-faire-valider-a-02-quels-comptes-servent-a-se-connecter.md)

- Émission et révocation des invitations, destination de retour, pseudo et canal d’aide. La capacité de lire un post Public sans compte est distincte de l’accès membre à la bêta.

## Validation de la fonctionnalité

- [ ] **CA-37.1** — Étant donné un compte sans publications, amis ni groupes, quand son premier fil s’ouvre, alors l’état vide indique comment démarrer sans afficher des données fictives (proposition).
- [ ] **CA-37.2** — Étant donné que le membre ignore la permission navigateur, quand il continue, alors il peut lire le réseau sans l’activer (proposition).
- [ ] **CA-37.3** — Étant donné un appareil incompatible avec l’IA, quand un membre rejoint NodeFriends, alors la première utilisation n’exige pas le modèle.
- [ ] **CA-37.4** — Étant donné que l’étape d’accès n’est pas terminée, quand le membre revient, alors le parcours ne l’affiche pas comme déjà connecté (proposition).

**Recette des arbitrages validés (complément de cette vue) :**

- [ ] Un compte en liste d’attente du jeu invité à NodeFriends démarre dans la bêta sans que l’invitation lui accorde l’accès au jeu.

## Maquettes et références

- [Index des 22 maquettes](../maquettes/README.md)
- [ADR-019](../adrs/adr-019-fermeture-et-beta.md)
