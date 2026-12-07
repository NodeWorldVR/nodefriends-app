# F-36 — Shorts : lecture, éligibilité et retour

- **Lot indicatif :** Shorts au MVP ; éligibilité à préciser
- **État :** Non commencé dans le projet documentaire ; décisions non confirmées à traiter séparément.
- **Source de vérité :** [SPEC-36 · Shorts : lecture, éligibilité et retour](../specs/spec-36-shorts-lecture-et-publication.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Préciser le parcours d’un Short de la composition à la lecture verticale.

## Acteurs et contexte

Membre connecté ; auteur d’un média ; lecteur autorisé.

## Périmètre fonctionnel et niveau de validation

- **EF-36.1** — **Confirmé.** Shorts ouvre une vue plein écran, vidéo verticale, défilement vertical et un seul Short au premier plan. La navigation globale ne reste pas visible dans le lecteur.
- **EF-36.2** — **Confirmé.** Le compositeur affiche l’option « Short » séparément de « Vidéo ».
- **EF-36.3** — **Proposition MVP.** Prévoir une sortie visible et une commande alternative au geste vertical. Quand le lecteur change de vidéo ou quitte la vue, seul le contenu au premier plan peut jouer.
- **EF-36.4** — **Proposition MVP.** Un fichier non accepté comme Short ne devient pas automatiquement un post vidéo. L’auteur peut ajuster son choix sans confondre échec et réussite.
- **EF-36.5** — **Bloqué par arbitrage.** Critères de durée et de cadrage ; formats acceptés ; lecture automatique, son initial, sous-titres et reprise après interruption.

> **Arbitrages produit validés.** Shorts fait partie des quatre formats validés au MVP, avec lecteur vertical. Même univers de sources que Classique/Galerie et mêmes contrôles de droits, sous réserve d’éligibilité au format.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-36.01](../taches/t-36-01-valider-les-regles-deligibilite-dun-short.md) | Valider les règles d’éligibilité d’un Short | Cadrage fonctionnel |
| [T-36.02](../taches/t-36-02-integrer-le-lecteur-vertical-avec-une-sortie-explicite.md) | Intégrer le lecteur vertical avec une sortie explicite | Réalisation / intégration |
| [T-36.03](../taches/t-36-03-recetter-changement-de-video-refus-du-format-et-retrait-dacces.md) | Recetter changement de vidéo, refus du format et retrait d’accès | Recette |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- [F-20 · Droits et audiences des contenus](f-20-droits-et-audiences.md)
- [F-23 · Médias et accessibilité](f-23-medias-et-accessibilite.md)

**Décisions liées :** [A-05](../taches/t-00-05-faire-valider-a-05-quel-perimetre-media-pour-le-premier-lancement.md)

- Limites d’éligibilité, vidéo hors format, audio et sous-titres, visibilité des interactions.
- Retour à l’onglet/position précédente et commandes accessibles.

## Validation de la fonctionnalité

- [ ] **CA-36.1** — Quand le membre ouvre Shorts, alors le lecteur est immersif et ne contient pas la barre de navigation globale.
- [ ] **CA-36.2** — Quand le membre avance verticalement, alors un seul Short est au premier plan, sans chevauchement audio (proposition pour l’audio).
- [ ] **CA-36.3** — Quand le membre quitte le lecteur, alors il retrouve le Fil d’actualité ; la destination exacte et la position restent à préciser.
- [ ] **CA-36.4** — Étant donné un média refusé, quand l’auteur essaie de le publier comme Short, alors l’écran ne le confirme pas comme publié (proposition).
- [ ] **CA-36.5** — Étant donné une vidéo devenue inaccessible, quand le membre revient dessus dans le lecteur, alors le média n’est plus lisible (proposition).

**Recette des arbitrages validés (complément de cette vue) :**

- [ ] Au MVP, un Short éligible provenant d’une source autorisée rejoint le lecteur Shorts sous réserve de ses droits.

## Maquettes et références

- [Index des 22 maquettes](../maquettes/README.md)
- [ADR-016](../adrs/adr-016-fil-et-recommandations.md)
- [ADR-020](../adrs/adr-020-medias-du-mvp.md)
