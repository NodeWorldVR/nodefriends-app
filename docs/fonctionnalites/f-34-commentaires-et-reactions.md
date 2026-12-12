# F-34 — Vies des commentaires et des réactions

- **Lot indicatif :** Socle bêta puis extensions
- **État :** Non commencé dans le projet documentaire ; décisions non confirmées à traiter séparément.
- **Source de vérité :** [SPEC-34 · Vies des commentaires et des réactions](../specs/spec-34-commentaires-et-reactions.md) · [Périmètre du MVP](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Éviter qu’un aperçu, un nouvel essai ou le retrait d’un commentaire produise un résultat ambigu.

## Acteurs et contexte

Membre autorisé à voir le post ; auteur du commentaire ; auteur du post ; modérateur habilité (rôle proposé).

## Périmètre fonctionnel et niveau de validation

- **EF-34.1** — **Confirmé.** Le sélecteur Classique montre une réaction en cours (« J’adore » survolée). Ni le survol ni le déplacement du focus ne confirment un choix.
- **EF-34.2** — **Confirmé.** La page de détail montre un champ de commentaire et des actions « J’aime » et « Répondre » sous les commentaires.
- **EF-34.3** — **Confirmé.** Parmi les six réactions proposées, un membre autorisé peut en appliquer une par post, la remplacer ou la retirer. Réessayer le même choix ne crée pas une seconde réaction.
- **EF-34.4** — **Confirmé.** Un commentaire publié est distinct de la saisie non envoyée. Son auteur peut le modifier ou le retirer. S’il a des réponses, « Commentaire supprimé » remplace son texte et les réponses sont conservées. Il n’y a qu’un niveau de réponse.
- **EF-34.5** — **Proposition après MVP.** Les réponses au-delà du premier niveau et l’historique public des modifications sont hors MVP. Les mentions avec contrôle d’accès sont incluses dès le MVP et détaillées dans SPEC-40.

> **Arbitrage produit validé.** La lecture d’un post Public sans compte ne fixe pas le droit de commenter ou réagir sans compte. Les règles de visibilité des interactions doivent rester distinctes.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-34.01](../taches/t-34-01-definir-la-vie-dune-reaction-de-lapercu-au-retrait.md) | Définir la vie d’une réaction de l’aperçu au retrait | Cadrage fonctionnel |
| [T-34.02](../taches/t-34-02-definir-envoi-et-retrait-dun-commentaire-et-sort-de-ses-reponses.md) | Définir envoi et retrait d’un commentaire et sort de ses réponses | Cadrage fonctionnel |
| [T-34.03](../taches/t-34-03-recetter-le-refus-la-perte-dacces-et-les-reessais-dinteraction.md) | Recetter le refus, la perte d’accès et les réessais d’interaction | Recette |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- [F-16 · Inscription et accès](f-16-inscription-et-acces.md)
- [F-20 · Droits et audiences des contenus](f-20-droits-et-audiences.md)
- [F-22 · Brouillons et cycle de publication](f-22-brouillons-et-cycle-publication.md)

**Décisions liées :** Voir les points ouverts de la spécification ; aucune décision technique n’est déduite.

- Palette et nombre de réactions par membre et par objet, personnes autorisées à commenter, profondeur, édition et sort des réponses après retrait.
- Choix de fermeture et de sélection sur mobile et au clavier ; règles de mentions, prévention des répétitions et contraintes de contenu.

## Validation de la fonctionnalité

- [ ] **CA-34.1** — Étant donné un post sans réaction du membre, quand celui-ci survole « J’adore » et ferme le sélecteur, alors son choix et le compteur restent inchangés.
- [ ] **CA-34.2** — Étant donné une réaction appliquée, quand le membre la remplace, alors une seule réaction du membre est comptabilisée (proposition).
- [ ] **CA-34.3** — Étant donné un envoi refusé, quand le membre revient au champ, alors le texte non confirmé est distinct des commentaires effectivement envoyés (proposition).
- [ ] **CA-34.4** — Étant donné un post devenu inaccessible, quand le membre confirme une réaction depuis un écran ancien, alors l’action ne s’applique pas (proposition).
- [ ] **CA-34.5** — Étant donné un commentaire retiré, quand un membre ouvre son ancien lien, alors le texte retiré n’est pas montré (proposition).

## Maquettes et références

- [Index des 22 maquettes](../maquettes/README.md)
- [ADR-015](../adrs/adr-015-publication-et-visibilite.md)
