# F-16 — Inscription et accès

- **Lot indicatif :** Socle bêta ; identité à arbitrer
- **État :** Non commencé dans le projet documentaire ; décisions non confirmées à traiter séparément.
- **Source de vérité :** [SPEC-16 · Inscription et accès](../specs/spec-16-inscription-et-acces.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Permettre à une personne de passer de l’accueil public à une session NodeFriends, sans confondre reprise des écrans NodeWorld VR et réutilisation de ses comptes.

## Acteurs et contexte

- Visiteur sans session, arrivant sur l’accueil public ou un lien qui nécessite une session.
- Membre disposant d’un compte autorisé. Le mode permettant de vérifier cette identité n’est pas arrêté.
- Les écrans « Créer un compte » et « Connexion » du site NodeWorld VR servent de référence ; aucun nouveau visuel n’est demandé pour ces deux pages.

## Périmètre fonctionnel et niveau de validation

- **EF-16.1** — **Confirmé.** « Créer un compte » depuis l’accueil et la connexion suivent les écrans de référence NodeWorld VR. Cette reprise visuelle n’implique ni SSO ni compte commun.
- **EF-16.2** — **Proposition MVP.** Quand l’accès réussit, le membre voit le fil ou revient à sa destination si elle reste autorisée. Sans session, une destination réservée affiche l’invitation à se connecter sans révéler son contenu.
- **EF-16.3** — **Proposition MVP.** Un accès refusé ou interrompu laisse la personne hors session, montre un message exploitable et permet de réessayer ou de revenir à l’accueil. Le message ne confirme pas l’existence d’un compte à un tiers.
- **EF-16.4** — **Proposition MVP.** La déconnexion termine l’accès aux vues réservées. Après actualisation ou retour arrière, le contenu privé n’est plus affiché à une personne sans session.
- **EF-16.5** — **Bloqué par arbitrage.** Les modes d’inscription, de vérification, de récupération et leur relation éventuelle avec NodeWorld VR ne sont pas définis. Ne pas traiter une inscription ou connexion NodeWorld VR comme une preuve d’accès NodeFriends.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-16.01](../taches/t-16-01-reprendre-les-reperes-visuels-dinscription-et-de-connexion-nodeworld.md) | Reprendre les repères visuels d’inscription et de connexion NodeWorld | Cadrage et réalisation |
| [T-16.02](../taches/t-16-02-definir-et-raccorder-le-parcours-dacces-retenu.md) | Définir et raccorder le parcours d’accès retenu | Cadrage fonctionnel |
| [T-16.03](../taches/t-16-03-couvrir-deconnexion-expiration-et-reprise-dacces.md) | Couvrir déconnexion, expiration et reprise d’accès | Recette / consolidation |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- Aucun.

**Décisions liées :** [A-02](../taches/t-00-02-faire-valider-a-02-quels-comptes-servent-a-se-connecter.md)

- Compte NodeFriends distinct ou identité partagée avec NodeWorld VR ? Quels parcours existent réellement et doivent être repris, en plus de leur présentation ?
- Quelles informations sont requises, lesquelles forment l’identifiant public et quelle vérification est attendue ?
- Le compte ouvre-t-il une session immédiatement ? Quel parcours de récupération et d’expiration ?

## Validation de la fonctionnalité

- [ ] **CA-16.1** — Étant donné l’accueil validé, quand le visiteur choisit « Créer un compte » ou « Connexion », alors le parcours attendu reprend les écrans NodeWorld VR de référence sans annoncer un compte commun non validé.
- [ ] **CA-16.2** — Étant donné un lien réservé ouvert sans session, quand la personne ouvre le lien, alors elle est invitée à se connecter et ne voit ni le texte ni le média réservé.
- [ ] **CA-16.3** — Étant donné une connexion réussie après ouverture d’un lien, quand la destination est autorisée, alors la personne la retrouve ; si elle ne l’est plus, une issue vers le fil est proposée.
- [ ] **CA-16.4** — Étant donné deux échecs d’accès de même catégorie pour un compte inconnu et un compte connu, quand le résultat est affiché, alors le message ne permet pas de les distinguer et propose de réessayer.
- [ ] **CA-16.5** — Étant donné un membre sur une page réservée, quand il se déconnecte puis actualise cette page, alors aucun contenu réservé ne s’affiche.

## Maquettes et références

- [Index des 22 maquettes](../maquettes/README.md)
