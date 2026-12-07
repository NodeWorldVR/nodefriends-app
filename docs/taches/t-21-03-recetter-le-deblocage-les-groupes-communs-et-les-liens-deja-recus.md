# T-21.03 — Recetter le déblocage, les groupes communs et les liens déjà reçus

- **Fonctionnalité :** [F-21 · Blocage et masquage](../fonctionnalites/f-21-blocage-et-masquage.md)
- **Type :** Recette
- **Lot indicatif :** Socle bêta puis extensions
- **État :** À préparer ; effets finaux à confirmer via les arbitrages liés
- **Références :** [SPEC-21 · Blocage et masquage](../specs/spec-21-blocage-et-masquage.md) · [Sommaire des tâches](README.md)

## Objectif

Recetter le déblocage, les groupes communs et les liens déjà reçus.

## Périmètre et travail

- **EF-21.2** — **Proposition MVP.** Après confirmation du blocage, les nouvelles sollicitations directes entre les membres (invitation d’ami ou nouveau message direct) ne sont pas possibles. Une action devenue interdite depuis une vue ancienne ne reçoit pas de confirmation de succès.
- **EF-21.3** — **Proposition MVP.** La personne peut retrouver sa liste de blocages, puis lever un blocage. La levée n’envoie ni demande d’ami ni message et ne recrée pas automatiquement une relation.
- **EF-21.4** — **Proposition après MVP.** « Masquer » retire un contenu de la vue personnelle du membre, sans le supprimer pour l’auteur ni modifier l’audience, l’amitié ou les droits de messagerie. Un retour permet d’annuler le masquage.
- **EF-21.5** — **Bloqué par arbitrage.** Décider de la portée exacte du blocage sur les profils, recherches, groupes partagés, archives de messages et demandes en cours. Distinguer une action personnelle d’un signalement relevant de la modération.

## Dépendances et décisions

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

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
