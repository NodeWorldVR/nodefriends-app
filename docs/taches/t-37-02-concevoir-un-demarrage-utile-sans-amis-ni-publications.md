# T-37.02 — Concevoir un démarrage utile sans amis ni publications

- **Fonctionnalité :** [F-37 · Première utilisation et démarrage à vide](../fonctionnalites/f-37-parcours-de-demarrage.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** Socle bêta
- **État :** Réalisé, vérifié en SSR local, avec PostgreSQL jetable et Chromium
- **Références :** [SPEC-37 · Première utilisation et démarrage à vide](../specs/spec-37-parcours-de-demarrage.md) · [Sommaire des tâches](README.md)

## Objectif

Concevoir un démarrage utile sans amis ni publications.

## Périmètre et travail

- [Interface et vérification · EF-37.2 · CA-37.1](../specs/spec-37-parcours-de-demarrage.md#interface-et-vérification)

- **Décision validée.** La première connexion membre ouvre un écran de bienvenue séparé avec **Aller au fil d’actualité**. Si un lien a été demandé et reste autorisé, proposer aussi **Reprendre le lien**. Les connexions suivantes ouvrent directement le lien autorisé, sinon le fil.

- **EF-37.2** — **Confirmé.** La bienvenue fournit une entrée vers le fil même sans amis ni publications.

- Décision appliquée : Concevoir le premier accès à vide pour un invité, y compris si son compte attend encore l’accès au jeu. Le canal d’aide est proposé, pas arrêté.

## Dépendances et décisions

- [ADR-019](../adrs/adr-019-fermeture-et-beta.md)

- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [F-19 · Relations et invitations entre membres](../fonctionnalites/f-19-relations-et-invitations.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-37.1** — Première bienvenue, accès au fil et reprise d’un lien autorisé.

- [x] **Recette de l’arbitrage** — Un invité sans amis ni publications voit un écran de bienvenue unique, distinct d’un refus d’admission à la bêta.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
