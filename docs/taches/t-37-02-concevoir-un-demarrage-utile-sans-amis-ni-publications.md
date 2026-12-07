# T-37.02 — Concevoir un démarrage utile sans amis ni publications

- **Fonctionnalité :** [F-37 · Première utilisation et démarrage à vide](../fonctionnalites/f-37-parcours-de-demarrage.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** Socle bêta
- **État :** À faire, dans le périmètre et le lot retenus
- **Références :** [SPEC-37 · Première utilisation et démarrage à vide](../specs/spec-37-parcours-de-demarrage.md) · [Sommaire des tâches](README.md)

## Objectif

Concevoir un démarrage utile sans amis ni publications.

## Périmètre et travail

- **EF-37.2** — **Proposition MVP.** Le membre peut accéder à un premier fil utile même sans amis ni groupes. Présenter des entrées vers ses premières actions autorisées, par exemple créer un post ou chercher une personne.

- Décision appliquée : Concevoir le premier accès à vide pour un invité, y compris si son compte attend encore l’accès au jeu. Le canal d’aide est proposé, pas arrêté.

## Dépendances et décisions

- [ADR-019](../adrs/adr-019-fermeture-et-beta.md)

- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [F-19 · Relations et invitations entre membres](../fonctionnalites/f-19-relations-et-invitations.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-37.1** — Étant donné un compte sans publications, amis ni groupes, quand son premier fil s’ouvre, alors l’état vide indique comment démarrer sans afficher des données fictives (proposition).

- [ ] **Recette de l’arbitrage** — Un invité sans amis ni publications voit un état de départ utile, distinct d’un refus d’admission à la bêta.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
