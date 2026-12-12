# SPEC-05 — Détail d’une publication

**Statut :** Référence des maquettes validées. Les compléments de comportement sont détaillés et qualifiés dans les fiches liées ; les critères ne sont pas des tests exécutés.

## Objectif

Ouvrir une publication individuelle depuis la Galerie et y consulter le contenu et les échanges.

## Acteurs et préconditions

- Lecteur autorisé, membre connecté ou visiteur hors connexion pour un post explicitement Public.

## Exigences fonctionnelles

- **EF-05.1** — Le détail affiche auteur, date relative, visibilité, légende et média ; un carrousel montre sa position et ses commandes.
- **EF-05.2** — Sur PC, le média est à gauche, les interactions et commentaires à droite. Sur mobile, ils sont sous le média dans une seule colonne.
- **EF-05.3** — Le lien « Retour à la galerie » est visible lors du parcours depuis Galerie.
- **EF-05.4** — **Confirmé.** L’accès direct à un post explicitement Public permet sa lecture sans compte ; un post Amis n’accorde pas cette possibilité.

## Interface et vérification

Adapter le retour à l’origine réelle. Depuis un lien direct, ne pas inventer de retour Galerie. Avant partage Amis, préciser « Seules les personnes autorisées pourront ouvrir ce lien ».

**Contrôle complémentaire · EF-05.3 · CA-05.1** — Ouvrir un lien après perte du droit depuis une alerte, la recherche et les favoris. Afficher une sortie utile sans légende, identité ou vignette privée.

[Maquette de travail](../maquettes/parcours.html#detail) · [T-05.01](../taches/t-05-01-construire-le-detail-desktop-et-mobile-autour-du-carrousel.md) · [CT-05.1](../qualite/cas-de-test/ct-05-detail-publication.md#ct-05-1) · [E2E-19](../qualite/e2e/e2e-19.md)

## Parcours principaux

1. Le membre ouvre la tuile du tram, parcourt les trois photos et lit la légende et les commentaires.
2. Le membre revient à la Galerie ou clique sur une action disponible.

## États et cas limites

- À concevoir : publication supprimée, accès non autorisé, média indisponible et absence de commentaire.
- Un membre non autorisé ne doit pas voir le contenu même s’il dispose d’un lien.

## Critères d’acceptation

- [ ] **CA-05.1** — Sur PC et mobile, la même publication conserve son auteur, sa légende, son audience et l’ordre des trois médias. Le retour vers Galerie est proposé uniquement pour une ouverture depuis celle-ci.
- [ ] **CA-05.2** — Le compteur et le média affiché évoluent ensemble ; pas de colonne latérale de commentaires sur mobile.

## Points à valider

- Présentation du détail en entrée directe, aperçus externes, interactions des visiteurs, déclinaisons musique et vidéo.


## Références

- [Sommaire des spécifications](README.md)
- [Détail d’une publication PC](../maquettes/NodeFriends-detail-publication-pc.webp)
- [Détail d’une publication mobile](../maquettes/NodeFriends-detail-publication-mobile.webp)
- [Complément : SPEC-25 — Enregistrés et partage](spec-25-enregistres-et-partage.md)
- [Complément : SPEC-39 — Liens directs, états d’accès et navigation](spec-39-liens-et-perte-acces.md)
- [Complément : SPEC-42 — Édition, retrait et changements d’audience](spec-42-edition-et-retrait-publication.md)
- [ADR-015 — Publication et visibilité](../adrs/adr-015-publication-et-visibilite.md)
