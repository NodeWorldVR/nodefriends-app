# T-21.02 — Appliquer les effets aux relations, contacts et surfaces visibles

- **Fonctionnalité :** [F-21 · Blocage et masquage](../fonctionnalites/f-21-blocage-et-masquage.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** Socle bêta puis extensions
- **État :** Blocage et déblocage partagés raccordés sur les surfaces validées
- **Références :** [SPEC-21 · Blocage et masquage](../specs/spec-21-blocage-et-masquage.md) · [Sommaire des tâches](README.md)

## Objectif

Appliquer les effets aux relations, contacts et surfaces visibles.

## Périmètre et travail

- **EF-21.2** — **Proposition MVP.** Après confirmation du blocage, les nouvelles sollicitations directes entre les membres (invitation d’ami ou nouveau message direct) ne sont pas possibles. Une action devenue interdite depuis une vue ancienne ne reçoit pas de confirmation de succès.
- **EF-21.3** — **Proposition MVP.** La personne peut retrouver sa liste de blocages, puis lever un blocage. La levée n’envoie ni demande d’ami ni message et ne recrée pas automatiquement une relation.
- **EF-21.4** — **Proposition après MVP.** « Masquer » retire un contenu de la vue personnelle du membre, sans le supprimer pour l’auteur ni modifier l’audience, l’amitié ou les droits de messagerie. Un retour permet d’annuler le masquage.

- Décision appliquée : Appliquer les effets aux surfaces sociales et vérifier le refus d’envoi via le service partagé, pas seulement la désactivation du bouton.

## Dépendances et décisions

- [ADR-017](../adrs/adr-017-messagerie-partagee-et-blocage.md)

- [F-19 · Relations et invitations entre membres](../fonctionnalites/f-19-relations-et-invitations.md)
- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [A-03 · Que doit faire un blocage ?](./t-00-03-faire-valider-a-03-que-doit-faire-un-blocage.md)
- [A-06 · Qui peut écrire à qui ?](./t-00-06-faire-valider-a-06-qui-peut-ecrire-a-qui.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-21.2** — Étant donné qu’un blocage applicable est confirmé, quand une invitation d’ami directe est tentée depuis une page ancienne, alors aucune invitation n’est indiquée comme envoyée.
- [ ] **CA-21.3** — Étant donné deux membres soumis à la règle de blocage, quand l’un essaie d’envoyer un nouveau message direct, alors aucun message n’apparaît comme transmis au destinataire.
- [ ] **CA-21.4** — Étant donné un blocage actif, quand son auteur le lève, alors l’entrée disparaît de sa liste sans qu’une nouvelle demande ou relation soit créée automatiquement.

- [ ] **Recette de l’arbitrage** — Dans les deux applications en staging, vérifier refus des nouveaux messages dans les deux sens et maintien de l’ancien historique.

## Livrable attendu

NodeFriends interroge la liste et envoie les opérations sur l’API de NodeWorld avec le jeton serveur. Les refus n’affichent pas l’auteur d’un blocage. Un envoi non confirmé n’est ni rejoué ni présenté comme réussi.
