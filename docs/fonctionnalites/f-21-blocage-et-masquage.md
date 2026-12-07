# F-21 — Blocage et masquage

- **Lot indicatif :** Socle bêta puis extensions
- **État :** Non commencé dans le projet documentaire ; décisions non confirmées à traiter séparément.
- **Source de vérité :** [SPEC-21 · Blocage et masquage](../specs/spec-21-blocage-et-masquage.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Distinguer une action de protection qui modifie les interactions entre membres d’un réglage personnel qui modifie seulement ce qu’une personne voit.

## Acteurs et contexte

- Membre connecté qui agit sur un autre membre ou sur un contenu visible.
- Autre membre éventuellement concerné, sans capacité à annuler la décision du premier.
- Les cas de groupe partagé, d’amitié existante et d’ancienne conversation doivent être arbitrés avant de figer les écrans.

## Périmètre fonctionnel et niveau de validation

- **EF-21.1** — **Proposition MVP.** Si la personne choisit « Bloquer », l’interface distingue cette action du masquage et indique avant validation les interactions affectées. Annuler ne modifie aucun état.
- **EF-21.2** — **Proposition MVP.** Après confirmation du blocage, les nouvelles sollicitations directes entre les membres (invitation d’ami ou nouveau message direct) ne sont pas possibles. Une action devenue interdite depuis une vue ancienne ne reçoit pas de confirmation de succès.
- **EF-21.3** — **Proposition MVP.** La personne peut retrouver sa liste de blocages, puis lever un blocage. La levée n’envoie ni demande d’ami ni message et ne recrée pas automatiquement une relation.
- **EF-21.4** — **Proposition après MVP.** « Masquer » retire un contenu de la vue personnelle du membre, sans le supprimer pour l’auteur ni modifier l’audience, l’amitié ou les droits de messagerie. Un retour permet d’annuler le masquage.
- **EF-21.5** — **Bloqué par arbitrage.** Décider de la portée exacte du blocage sur les profils, recherches, groupes partagés, archives de messages et demandes en cours. Distinguer une action personnelle d’un signalement relevant de la modération.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-21.01](../taches/t-21-01-cadrer-les-effets-distincts-du-blocage-et-du-masquage.md) | Cadrer les effets distincts du blocage et du masquage | Cadrage fonctionnel |
| [T-21.02](../taches/t-21-02-appliquer-les-effets-aux-relations-contacts-et-surfaces-visibles.md) | Appliquer les effets aux relations, contacts et surfaces visibles | Réalisation / intégration |
| [T-21.03](../taches/t-21-03-recetter-le-deblocage-les-groupes-communs-et-les-liens-deja-recus.md) | Recetter le déblocage, les groupes communs et les liens déjà reçus | Recette |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- [F-19 · Relations et invitations entre membres](f-19-relations-et-invitations.md)
- [F-20 · Droits et audiences des contenus](f-20-droits-et-audiences.md)

**Décisions liées :** [A-03](../taches/t-00-03-faire-valider-a-03-que-doit-faire-un-blocage.md), [A-06](../taches/t-00-06-faire-valider-a-06-qui-peut-ecrire-a-qui.md), [A-07](../taches/t-00-07-faire-valider-a-07-comment-entre-t-on-dans-un-groupe.md)

- Le blocage met-il fin à une amitié existante et aux demandes en attente ? Les conversations historiques restent-elles lisibles, et par qui ?
- Quel comportement dans un groupe commun et sur un lien direct vers un profil ou un post ? Quels messages et indications montrer à chacun ?
- Faut-il inclure au MVP le masquage d’un post, le masquage des publications d’un membre ou aucun des deux ?

## Validation de la fonctionnalité

- [ ] **CA-21.1** — Étant donné un membre qui ouvre « Bloquer », quand il annule la confirmation, alors son état relationnel ne change pas.
- [ ] **CA-21.2** — Étant donné qu’un blocage applicable est confirmé, quand une invitation d’ami directe est tentée depuis une page ancienne, alors aucune invitation n’est indiquée comme envoyée.
- [ ] **CA-21.3** — Étant donné deux membres soumis à la règle de blocage, quand l’un essaie d’envoyer un nouveau message direct, alors aucun message n’apparaît comme transmis au destinataire.
- [ ] **CA-21.4** — Étant donné un blocage actif, quand son auteur le lève, alors l’entrée disparaît de sa liste sans qu’une nouvelle demande ou relation soit créée automatiquement.
- [ ] **CA-21.5** — Étant donné deux lecteurs autorisés d’un post, quand le premier masque le post, alors sa vue n’affiche plus l’élément et le second continue de pouvoir le lire.
- [ ] **CA-21.6** — Étant donné un contenu nouvellement masqué, quand le membre annule le masquage, alors le contenu réapparaît s’il est toujours accessible.

## Maquettes et références

- [Index des 22 maquettes](../maquettes/README.md)
