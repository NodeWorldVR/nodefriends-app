# F-35 — Composition du fil et cohérence des vues

- **Lot indicatif :** Bêta puis MVP public proposé
- **État :** Non commencé dans le projet documentaire ; décisions non confirmées à traiter séparément.
- **Source de vérité :** [SPEC-35 · Composition du fil et cohérence des vues](../specs/spec-35-composition-du-fil.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Préciser quels contenus peuvent apparaître dans les trois modes, sans décider l’ordre ni les sources.

## Acteurs et contexte

Membre connecté ; auteur d’un post ; lecteur qui a perdu l’accès à une publication.

## Périmètre fonctionnel et niveau de validation

- **EF-35.1** — **Confirmé.** Classique, Galerie et Shorts sont trois entrées du Fil d’actualité. Galerie est une mosaïque ; Shorts est un lecteur vertical plein écran.
- **EF-35.2** — **Proposition MVP.** Appliquer l’audience et les restrictions à toutes les vues et au détail : passer de Classique à Galerie ne doit pas élargir les droits.
- **EF-35.3** — **Proposition MVP.** Distinguer les filtres de représentation : Classique peut afficher un post texte seul ; Galerie demande un média éligible ; Shorts demande une vidéo éligible en tant que Short.
- **EF-35.4** — **Bloqué par arbitrage.** Définir les sources et leur priorité : amis uniquement, groupes rejoints, contenus publics recommandés, abonnements si retenus. Aucun algorithme ni ordre n’est acté.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-35.01](../taches/t-35-01-decider-les-sources-et-leligibilite-par-mode-du-fil.md) | Décider les sources et l’éligibilité par mode du fil | Cadrage fonctionnel |
| [T-35.02](../taches/t-35-02-appliquer-les-droits-au-contenu-et-aux-apercus-des-trois-modes.md) | Appliquer les droits au contenu et aux aperçus des trois modes | Réalisation / intégration |
| [T-35.03](../taches/t-35-03-couvrir-fil-vide-nouvel-element-reprise-et-perte-de-visibilite.md) | Couvrir fil vide, nouvel élément, reprise et perte de visibilité | Recette / consolidation |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- [F-20 · Droits et audiences des contenus](f-20-droits-et-audiences.md)
- [F-23 · Médias et accessibilité](f-23-medias-et-accessibilite.md)

**Décisions liées :** [A-01](../taches/t-00-01-faire-valider-a-01-peut-on-lire-une-publication-public-sans-etre-connecte.md), [A-04](../taches/t-00-04-faire-valider-a-04-dou-viennent-les-publications-du-premier-fil.md), [A-05](../taches/t-00-05-faire-valider-a-05-quel-perimetre-media-pour-le-premier-lancement.md)

- Sources et ordre de chaque fil, présence des publications propres, règles de rafraîchissement et de reprise, choix de la tuile d’un carrousel.
- Les Shorts apparaissent-ils aussi dans Classique ou Galerie ? Les posts de groupes sont-ils dans le fil global ?

## Validation de la fonctionnalité

- [ ] **CA-35.1** — Quand un membre ouvre Classique puis Galerie, alors chaque onglet montre sa représentation sans créer un sous-onglet supplémentaire.
- [ ] **CA-35.2** — Étant donné un post texte seul visible, quand le membre ouvre la Galerie, alors aucune tuile sans média n’est présentée pour ce post (proposition).
- [ ] **CA-35.3** — Étant donné un post avec plusieurs médias, quand la tuile est ouverte, alors elle ouvre le détail du bon post et non une publication différente.
- [ ] **CA-35.4** — Étant donné un post devenu privé pour le lecteur, quand il recharge Classique, Galerie ou Shorts, alors il n’y figure plus (proposition).
- [ ] **CA-35.5** — Étant donné une erreur de chargement, quand elle est affichée, alors elle ne se présente pas comme un fil réellement vide (proposition).

## Maquettes et références

- [Index des 22 maquettes](../maquettes/README.md)
