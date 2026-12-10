# F-40 — Découverte sociale et mentions

- **Lot indicatif :** MVP
- **État :** Découverte, mentions, abonnements et mots-dièse vérifiés en local.
- **Source de vérité :** [SPEC-40 · Découverte sociale et mentions](../specs/spec-40-decouverte-sociale-et-mentions.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Cadrer l’extension vers la découverte de conversations publiques, sans la confondre avec l’amitié.

## Acteurs et contexte

Membres connectés ; personne mentionnée ; lecteurs selon les audiences à retenir.

## Périmètre fonctionnel et niveau de validation

- **EF-40.1** — **Confirmé.** La recherche de maquette propose des amis, groupes et publications ; « Commentaires et mentions » existe dans les réglages de notifications.
- **EF-40.2** — **Proposition MVP.** Découverte de personnes et d’espaces auxquels un membre a droit ; ne pas assimiler une suggestion de recherche à une invitation envoyée.
- **EF-40.3 — Abonnements confirmés au MVP.** Un abonnement nécessite une demande et l’acceptation du compte suivi. Il ne crée ni amitié ni droit de lecture. Les publications personnelles accessibles de ce compte peuvent alors apparaître dans les trois modes du fil chronologique. Les fonctions de groupe et de repartage conservent leurs propres règles. Amis → Abonnements est privé : demandes reçues ou envoyées, comptes suivis, abonnés ; accepter, refuser, annuler, se désabonner ou retirer un abonné. Une seule alerte interne est créée lors de la demande puis lors de son acceptation.
- **Abonnements et blocages.** Un blocage confirmé dans NodeFriends annule demandes et abonnements dans les deux sens ; le déblocage ne les recrée pas. Les blocages externes sont appliqués à la lecture par NodeWorld et les blocages confirmés par sa liste sont réconciliés. Un blocage puis déblocage fait uniquement hors NodeFriends, sans événement ou état intermédiaire observé, ne peut pas être reconstitué.
- **Sujets/mots-dièse :** retenus au MVP pour la découverte uniquement. En étant connecté, cliquer un mot-dièse dans une publication ouvre la recherche **Publications**, filtrée à ce mot-dièse entier, sans distinction d’accents ou de casse. Les résultats suivent les droits de lecture actuels ; aucun abonnement, aucune alerte ni modification du fil.
- **EF-40.4** — **Confirmé.** Les mentions `@pseudo` dans les publications et commentaires peuvent déclencher une alerte interne à l’envoi initial, pour un membre qui peut déjà lire le contenu, même s’il n’est pas ami. À la prochaine activité du destinataire, NodeFriends vérifie les droits de ce compte avant d’afficher ou de compter l’alerte. Modifier le texte n’envoie pas d’alerte. Ni la mention ni son alerte ne modifient l’audience.

> **Arbitrage produit validé.** Découvrir un post Public et le voir dans son fil sont distincts : pas d’insertion automatique hors réseau au lancement ; la recommandation est pour plus tard, sans masquer le reste. Le suivi approuvé par le compte suivi est une source distincte et ne modifie pas les droits.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-40.01](../taches/t-40-01-distinguer-resultat-de-recherche-suggestion-et-demande-envoyee.md) | Distinguer résultat de recherche, suggestion et demande envoyée | Cadrage et réalisation |
| [T-40.02](../taches/t-40-02-cadrer-mentions-et-alertes-sans-modification-des-droits.md) | Cadrer mentions et alertes sans modification des droits | Cadrage fonctionnel |
| [T-40.03](../taches/t-40-03-etudier-abonnements-et-sujets-comme-extensions-separees.md) | Étudier abonnements et sujets comme extensions séparées | Cadrage fonctionnel |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- [F-19 · Relations et invitations entre membres](f-19-relations-et-invitations.md)
- [F-24 · Recherche et découverte](f-24-recherche-et-decouverte.md)
- [F-28 · Centre et préférences de notifications](f-28-notifications-centre-et-preferences.md)

**Décisions liées :** [A-03](../taches/t-00-03-faire-valider-a-03-que-doit-faire-un-blocage.md)

- Le suivi des sujets, les fils publics et la recommandation ne font pas partie de cette décision.

## Validation de la fonctionnalité

- [ ] **CA-40.1** — Quand le membre clique un résultat de recherche de personne, alors aucune demande d’ami n’est envoyée par simple consultation (proposition).
- [x] **CA-40.2** — Quand une personne est mentionnée dans un post auquel elle n’a pas accès, alors la mention ne lui accorde pas l’accès (proposition).
- [x] **CA-40.3** — Quand un contenu mentionné devient inaccessible, alors l’ouverture d’une alerte ne montre pas le contenu masqué (proposition).
- [x] **CA-40.4** — Un suivi accepté ajoute uniquement le contenu autorisé et peut cesser sans retirer une amitié ; un blocage ne laisse aucun suivi local réactivable.
- [x] **CA-40.5** — La recherche par mot-dièse n’affiche que les publications accessibles portant ce mot-dièse entier. Après perte d’accès, ni la publication ni son extrait n’apparaissent dans les résultats. Le fil reste inchangé.

## Maquettes et références

- [Index des 22 maquettes](../maquettes/README.md)
- [ADR-016](../adrs/adr-016-fil-et-recommandations.md)
