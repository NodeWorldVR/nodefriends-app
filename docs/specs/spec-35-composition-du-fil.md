# SPEC-35 — Composition du fil et cohérence des vues

**Statut :** Dossier fonctionnel ; seuls les éléments marqués « Confirmé » sont validés.

## Objectif

Préciser quels contenus peuvent apparaître dans les trois modes, sans décider l’ordre ni les sources.

## Acteurs et préconditions

Membre connecté ; auteur d’un post ; lecteur qui a perdu l’accès à une publication.

## Exigences fonctionnelles

- **EF-35.1** — **Confirmé.** Classique, Galerie et Shorts sont trois entrées du Fil d’actualité. Galerie est une mosaïque ; Shorts est un lecteur vertical plein écran.
- **EF-35.2** — **Proposition MVP.** Appliquer l’audience et les restrictions à toutes les vues et au détail : passer de Classique à Galerie ne doit pas élargir les droits.
- **EF-35.3** — **Proposition MVP.** Distinguer les filtres de représentation : Classique peut afficher un post texte seul ; Galerie demande un média éligible ; Shorts demande une vidéo éligible en tant que Short.
- **EF-35.4** — **Bloqué par arbitrage.** Définir les sources et leur priorité : amis uniquement, groupes rejoints, contenus publics recommandés, abonnements si retenus. Aucun algorithme ni ordre n’est acté.

## Parcours principaux

1. Consulter le fil, ouvrir la Galerie, puis vérifier les types présents et l’ouverture correcte de chaque contenu.
2. Reprendre la lecture après une absence ou un retour depuis un détail, sans confondre contenu nouveau et contenu déjà parcouru.
3. Retirer l’accès à une publication de test, puis parcourir chacune des vues en tant que lecteur qui n’y a plus droit.

## États et cas limites

- Distinguer chargement initial, aucun contenu éligible, échec de chargement, fin du fil et nouvel élément disponible.
- Pour un post à plusieurs médias, décider si Galerie montre le premier, une couverture choisie ou plusieurs tuiles. Ne pas traiter la règle comme validée.
- En cas de retrait de visibilité, un compteur ou un aperçu ne doit pas révéler le contenu masqué.

## Critères d’acceptation

- [ ] **CA-35.1** — Quand un membre ouvre Classique puis Galerie, alors chaque onglet montre sa représentation sans créer un sous-onglet supplémentaire.
- [ ] **CA-35.2** — Étant donné un post texte seul visible, quand le membre ouvre la Galerie, alors aucune tuile sans média n’est présentée pour ce post (proposition).
- [ ] **CA-35.3** — Étant donné un post avec plusieurs médias, quand la tuile est ouverte, alors elle ouvre le détail du bon post et non une publication différente.
- [ ] **CA-35.4** — Étant donné un post devenu privé pour le lecteur, quand il recharge Classique, Galerie ou Shorts, alors il n’y figure plus (proposition).
- [ ] **CA-35.5** — Étant donné une erreur de chargement, quand elle est affichée, alors elle ne se présente pas comme un fil réellement vide (proposition).

## Points à valider

- Sources et ordre de chaque fil, présence des publications propres, règles de rafraîchissement et de reprise, choix de la tuile d’un carrousel.
- Les Shorts apparaissent-ils aussi dans Classique ou Galerie ? Les posts de groupes sont-ils dans le fil global ?

## Références

- [Sommaire des spécifications](README.md)
- [SPEC-03 : fil actualite](spec-03-fil-actualite.md)
- [SPEC-05 : detail publication](spec-05-detail-publication.md)
- [SPEC-20 : droits et audiences](spec-20-droits-et-audiences.md)
- [SPEC-36 : shorts lecture et publication](spec-36-shorts-lecture-et-publication.md)
