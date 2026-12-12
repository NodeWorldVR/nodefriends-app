# T-21.03 — Recetter le déblocage, les groupes communs et les liens déjà reçus

- **Fonctionnalité :** [F-21 · Blocage et masquage](../fonctionnalites/f-21-blocage-et-masquage.md)
- **Type :** Recette
- **Lot indicatif :** Socle bêta puis extensions
- **État :** Recette locale exécutée avec PostgreSQL et NodeWorld simulé
- **Références :** [SPEC-21 · Blocage et masquage](../specs/spec-21-blocage-et-masquage.md) · [Sommaire des tâches](README.md)

## Objectif

Recetter le déblocage, les groupes communs et les liens déjà reçus.

## Périmètre et travail

- **EF-21.2** — **Proposition MVP.** Après confirmation du blocage, les nouvelles sollicitations directes entre les membres (invitation d’ami ou nouveau message direct) ne sont pas possibles. Une action devenue interdite depuis une vue ancienne ne reçoit pas de confirmation de succès.
- **EF-21.3** — **Proposition MVP.** La personne peut retrouver sa liste de blocages, puis lever un blocage. La levée n’envoie ni demande d’ami ni message et ne recrée pas automatiquement une relation.
- **EF-21.4** — **Proposition après MVP.** « Masquer » retire un contenu de la vue personnelle du membre, sans le supprimer pour l’auteur ni modifier l’audience, l’amitié ou les droits de messagerie. Un retour permet d’annuler le masquage.
- **EF-21.5** — Voir le périmètre confirmé et les points ouverts dans l’ADR lié.

- Décision appliquée : Recetter le groupe commun, le lien direct comme compte identifié et le déblocage sans recréation de l’amitié. Un post Public hors session reste lisible.

## Dépendances et décisions

- [ADR-017](../adrs/adr-017-messagerie-partagee-et-blocage.md)

- [T-21.01 · Cadrer les effets distincts du blocage et du masquage](./t-21-01-cadrer-les-effets-distincts-du-blocage-et-du-masquage.md)
- [T-21.02 · Appliquer les effets aux relations, contacts et surfaces visibles](./t-21-02-appliquer-les-effets-aux-relations-contacts-et-surfaces-visibles.md)
- [F-19 · Relations et invitations entre membres](../fonctionnalites/f-19-relations-et-invitations.md)
- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [A-03 · Que doit faire un blocage ?](./t-00-03-faire-valider-a-03-que-doit-faire-un-blocage.md)
- [A-07 · Comment entre-t-on dans un groupe ?](./t-00-07-faire-valider-a-07-comment-entre-t-on-dans-un-groupe.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-21.4** — Étant donné un blocage actif, quand son auteur le lève, alors l’entrée disparaît de sa liste sans qu’une nouvelle demande ou relation soit créée automatiquement.
- [ ] **CA-21.5** — Étant donné deux lecteurs autorisés d’un post, quand le premier masque le post, alors sa vue n’affiche plus l’élément et le second continue de pouvoir le lire.
- [ ] **CA-21.6** — Étant donné un contenu nouvellement masqué, quand le membre annule le masquage, alors le contenu réapparaît s’il est toujours accessible.

- [ ] **Recette de l’arbitrage** — Avant blocage, pendant blocage puis après déblocage, vérifier visibilité connectée selon droits, aucun rétablissement automatique d’amitié, historique non supprimé.

## Livrable attendu

La recette vérifie annulation, confirmation, visibilité des blocs pour leur seul auteur, liens directs, groupe commun, retrait d’une demande envoyée, conservation de l’historique et absence de restauration automatique de l’amitié. Les intentions d’amitié locales sont aussi vérifiées : annulation dans les deux sens, préservation d’une demande sans rapport, conservation sans renvoi pour un pseudo ambigu, refus explicite et confirmation perdue. La propagation sur NodeWorld VR réel n’est pas testée.
