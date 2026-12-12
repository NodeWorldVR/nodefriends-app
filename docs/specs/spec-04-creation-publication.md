# SPEC-04 — Créer une publication

**Statut :** Référence des maquettes validées. Les compléments de comportement sont détaillés et qualifiés dans les fiches liées ; les critères ne sont pas des tests exécutés.

## Objectif

Permettre de préparer, conserver en brouillon ou publier un post avec ou sans média.

## Acteurs et préconditions

- Membre connecté, auteur de la publication.

## Exigences fonctionnelles

- **EF-04.1** — Le formulaire affiche l’auteur, un champ de texte et un choix de visibilité. Pour un nouveau post personnel, l’audience mémorisée dans **Paramètres → Confidentialité** est présélectionnée (**Amis** initialement). L’auteur peut la modifier sans changer son réglage.
- **EF-04.2** — Les quatre familles Photo, Musique, Vidéo classique et Short sont au MVP sous « Médias », selon les [formats et limites validés](../adrs/adr-020-medias-du-mvp.md). La maquette montre un carrousel photo : ajouter, retirer et réorganiser les éléments. Les photos, la musique et les vidéos classiques peuvent cohabiter ; un Short s’ouvre séparément. Les médias importés apparaissent dans la bibliothèque du propriétaire connecté.
- **EF-04.3** — « Publier » et « Enregistrer le brouillon » sont deux actions séparées. Un brouillon n’est pas une publication visible par son audience.

## Interface et vérification

Indiquer les limites du format avant sélection et les erreurs par fichier. Proposer « Décrire la photo », « Avancer », « Reculer » et « Retirer la photo N », avec annulation du retrait. Annoncer la nouvelle position. Montrer la progression individuelle et proposer le brouillon avant une sortie à risque. Au choix Public, afficher « Lisible même sans compte ».

**Contrôle complémentaire · EF-04.2 · CA-04.2** — Sans glisser, déplacer la troisième photo en tête. Après interruption, conserver ordre, texte et audience, reprendre sans doublon et retrouver le brouillon enregistré.

[Maquette de travail](../maquettes/parcours.html#creer) · [T-04.02](../taches/t-04-02-integrer-le-panneau-medias-et-le-reordonnancement-du-carrousel.md) · [CT-04.2](../qualite/cas-de-test/ct-04-creation-publication.md#ct-04-2) · [E2E-08](../qualite/e2e/e2e-08.md)

## Parcours principaux

1. Le membre écrit, choisit la visibilité, ajoute et ordonne les médias, puis publie ou enregistre un brouillon.
2. Sur mobile, l’action « Réorganiser les médias » est accessible sous les aperçus et les actions principales sont au-dessus de la barre de navigation.

## États et cas limites

- À concevoir : envoi en cours, erreur, média rejeté, confirmation et reprise de brouillon. Une erreur de publication ne doit pas faire croire que le post est visible.
- Les options Musique, Vidéo et Short sont montrées ; leurs sous-formulaires ne sont pas maquettés.

## Critères d’acceptation

- [ ] **CA-04.1** — Une publication texte seule est possible.
- [ ] **CA-04.2** — Le post reprend la visibilité choisie et l’ordre des photos présenté avant publication.
- [ ] **CA-04.3** — Le brouillon n’apparaît pas dans le fil comme une publication.
- [ ] **CA-04.4** — Étant donné un nouveau post, quand la composition s’ouvre, alors « Amis » est présélectionné si aucun réglage n’a été enregistré ; sinon « Amis » ou « Public » selon le choix du compte. Une modification dans le compositeur n’est appliquée qu’à ce post.

## Points à valider

- Limites cumulées des publications mixtes, encodages, traitement des fichiers incompatibles, durée de conservation et point d’accès aux brouillons.

## Références

- [Sommaire des spécifications](README.md)
- [Créer une publication PC](../maquettes/NodeFriends-creer-une-publication-pc.webp)
- [Créer une publication mobile](../maquettes/NodeFriends-creer-une-publication-mobile.webp)
- [Complément : SPEC-22 — Brouillons et cycle de publication](spec-22-brouillons-et-cycle-publication.md)
- [Complément : SPEC-23 — Médias et accessibilité](spec-23-medias-et-accessibilite.md)
- [Complément : SPEC-42 — Édition, retrait et changements d’audience](spec-42-edition-et-retrait-publication.md)
- [ADR-015 — Publication et visibilité](../adrs/adr-015-publication-et-visibilite.md)
- [ADR-020 — Médias du MVP](../adrs/adr-020-medias-du-mvp.md)
