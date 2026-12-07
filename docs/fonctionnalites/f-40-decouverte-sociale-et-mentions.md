# F-40 — Découverte sociale et mentions

- **Lot indicatif :** MVP pour la découverte ; extensions non retenues par défaut
- **État :** Non commencé dans le projet documentaire ; décisions non confirmées à traiter séparément.
- **Source de vérité :** [SPEC-40 · Découverte sociale et mentions](../specs/spec-40-decouverte-sociale-et-mentions.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Cadrer l’extension vers la découverte de conversations publiques, sans la confondre avec l’amitié.

## Acteurs et contexte

Membres connectés ; personne mentionnée ; lecteurs selon les audiences à retenir.

## Périmètre fonctionnel et niveau de validation

- **EF-40.1** — **Confirmé.** La recherche de maquette propose des amis, groupes et publications ; « Commentaires et mentions » existe dans les réglages de notifications.
- **EF-40.2** — **Proposition MVP.** Découverte de personnes et d’espaces auxquels un membre a droit ; ne pas assimiler une suggestion de recherche à une invitation envoyée.
- **EF-40.3** — **Proposition après MVP.** Suivre un compte sans amitié, sujets ou mots-dièse, fils publics et diffusion recommandée à étudier comme fonctions distinctes.
- **EF-40.4** — **Bloqué par arbitrage.** Qui peut mentionner qui, quel contenu le destinataire peut ouvrir, et quelles sources sont montrées par défaut.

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

- Faut-il séparer amis et abonnements ? Mentions MVP ou plus tard ? Sujets, mots-dièse, découverte publique et règles de notification.

## Validation de la fonctionnalité

- [ ] **CA-40.1** — Quand le membre clique un résultat de recherche de personne, alors aucune demande d’ami n’est envoyée par simple consultation (proposition).
- [ ] **CA-40.2** — Quand une personne est mentionnée dans un post auquel elle n’a pas accès, alors la mention ne lui accorde pas l’accès (proposition).
- [ ] **CA-40.3** — Quand un contenu mentionné devient inaccessible, alors l’ouverture d’une alerte ne montre pas le contenu masqué (proposition).
- [ ] **CA-40.4** — Étant donné qu’aucun abonnement n’a été validé, quand le guide du MVP est consulté, alors il ne présente pas le suivi unilatéral comme disponible.

## Maquettes et références

- [Index des 22 maquettes](../maquettes/README.md)
