# F-22 — Brouillons et cycle de publication

- **Lot indicatif :** Socle bêta
- **État :** Partiel : conservation du brouillon et publication sans doublon vérifiées localement ; liste privée raccordée depuis Actions ; conservation sans expiration, retrait manuel et accès depuis deux sessions du même compte vérifiés localement.
- **Source de vérité :** [SPEC-22 · Brouillons et cycle de publication](../specs/spec-22-brouillons-et-cycle-publication.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Permettre de préparer et de publier un post sans confondre enregistrement privé et publication visible.

## Acteurs et contexte

Auteur connecté avec accès au formulaire de création ; lecteur soumis à l’audience choisie. Ces règles ne présument ni du mécanisme de connexion ni de comptes partagés avec NodeWorld VR.

## Périmètre fonctionnel et niveau de validation

- **EF-22.1** — Confirmé.** Le formulaire permet de rédiger un texte, d’ajouter des médias facultatifs, de choisir une audience et d’utiliser distinctement **Publier** ou **Enregistrer le brouillon**.
- **EF-22.2 — Confirmé.** Un brouillon conserve le texte, l’audience et l’ordre des médias. Seul l’auteur peut le retrouver dans **Actions → Mes brouillons** et le reprendre ; il n’apparaît jamais dans le fil, la galerie ni le profil public. Un groupe n’apparaît que si l’auteur peut toujours y rédiger.
- **EF-22.3 — Confirmé.** Une publication réussie ouvre son détail et consomme le brouillon. Après une coupure sans confirmation, **Réessayer sans doublon** poursuit la même tentative, sans renvoi automatique.
- **EF-22.4 — Recette locale.** Si l’envoi échoue ou si un média sélectionné n’est pas prêt, conserver la saisie et permettre de corriger ou de réessayer.
- **EF-22.5** — Après MVP.** Évaluer planification et historique d’édition séparément ; aucune date de publication future n’est promise.

> **Arbitrage produit validé.** Pour un nouveau post l’audience initiale est Amis ; reprendre un brouillon n’est pas une approbation pour remplacer son audience enregistrée par la valeur initiale. La modification reste possible avant publication.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

Les brouillons ne sont pas purgés par ancienneté. La liste est paginée, sans plafond de brouillons par compte. L’auteur peut les retirer après confirmation sans toucher aux fichiers de sa bibliothèque.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-22.01](../taches/t-22-01-conserver-un-brouillon-prive-et-ses-champs.md) | Conserver un brouillon privé et ses champs | Cadrage et réalisation |
| [T-22.02](../taches/t-22-02-raccorder-la-reprise-et-la-transition-vers-une-publication-unique.md) | Raccorder la reprise et la transition vers une publication unique | Réalisation / intégration |
| [T-22.03](../taches/t-22-03-couvrir-la-saisie-invalide-le-renvoi-et-lechec-sans-perte-de-texte.md) | Couvrir la saisie invalide, le renvoi et l’échec sans perte de texte | Recette / consolidation |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- [F-16 · Inscription et accès](f-16-inscription-et-acces.md)
- [F-20 · Droits et audiences des contenus](f-20-droits-et-audiences.md)

**Décisions liées :** [A-11](../taches/t-00-11-faire-valider-a-11-quelle-audience-par-defaut-et-quels-champs-de-profil.md)

**Portée validée :** les brouillons enregistrés sont accessibles sur tous les appareils connectés au même compte. La saisie non enregistrée reste dans son onglet. Aucun enregistrement automatique ni fusion des rédactions.

## Validation de la fonctionnalité

- [ ] **CA-22.1** — Étant donné un texte sans média, quand l’auteur le publie avec une audience, alors le post est visible aux lecteurs autorisés.
- [ ] **CA-22.2** — Étant donné un brouillon avec trois médias, quand l’auteur le reprend, alors texte, audience et ordre sont conservés.
- [ ] **CA-22.3** — Étant donné un brouillon, quand un tiers explore fil, galerie et profil, alors il n’y figure pas.
- [x] **CA-22.4** — Étant donné une publication en traitement, quand l’auteur répète l’action, alors un seul post et aucun brouillon résiduel sont visibles après succès.
- [x] **CA-22.5** — Étant donné un échec d’envoi, quand l’auteur revient au formulaire, alors il retrouve le contenu et peut corriger ou réessayer.

## Maquettes et références

- [Index des 22 maquettes](../maquettes/README.md)
- [ADR-015](../adrs/adr-015-publication-et-visibilite.md)
