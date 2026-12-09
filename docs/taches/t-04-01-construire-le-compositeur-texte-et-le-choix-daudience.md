# T-04.01 — Construire le compositeur texte et le choix d’audience

- **Fonctionnalité :** [F-04 · Créer une publication](../fonctionnalites/f-04-creation-publication.md)
- **Type :** Cadrage et réalisation
- **Lot indicatif :** Socle bêta
- **État :** Texte et audience implémentés et testés localement ; médias et brouillons séparés
- **Références :** [SPEC-04 · Créer une publication](../specs/spec-04-creation-publication.md) · [Sommaire des tâches](README.md)

## Objectif

Construire le compositeur texte et le choix d’audience.

## Périmètre et travail

- **EF-04.1** — Le formulaire affiche l’auteur, un champ de texte et un choix de visibilité ; « Amis » est l’audience initiale retenue, modifiable avant publication.

- Décision appliquée : Initialiser les nouveaux posts à **Amis** et préserver le choix explicite avant publication.

## Dépendances et décisions

- [ADR-015](../adrs/adr-015-publication-et-visibilite.md)

- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-22 · Brouillons et cycle de publication](../fonctionnalites/f-22-brouillons-et-cycle-publication.md)
- [F-23 · Médias et accessibilité](../fonctionnalites/f-23-medias-et-accessibilite.md)
- [A-11 · Quelle audience par défaut et quels champs de profil ?](./t-00-11-faire-valider-a-11-quelle-audience-par-defaut-et-quels-champs-de-profil.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-04.1** — Une publication texte seule est possible.
- [ ] **CA-04.2** — Le post reprend la visibilité choisie et l’ordre des photos présenté avant publication.

- [x] **Recette de l’arbitrage** — Ouvrir un nouveau compositeur : **Amis** est sélectionné ; choisir **Public** et vérifier la portée du post publié.

Sur les vraies routes SSR et sur PostgreSQL jetable, Playwright a publié sur mobile un texte Amis et un texte Public. Le lien du second est accessible sans compte, sans photo ni identité d’auteur copiée. L’API NodeWorld était simulée ; tests du carrousel prévus avec T-04.02 et T-05.02.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
