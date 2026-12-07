# T-12.02 — Relier l’audience par défaut au compositeur sans la modifier à la publication

- **Fonctionnalité :** [F-12 · Paramètres : Confidentialité](../fonctionnalites/f-12-parametres-confidentialite.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** Socle bêta
- **État :** À préparer ; effets finaux à confirmer via les arbitrages liés
- **Références :** [SPEC-12 · Paramètres : Confidentialité](../specs/spec-12-parametres-confidentialite.md) · [Sommaire des tâches](README.md)

## Objectif

Relier l’audience par défaut au compositeur sans la modifier à la publication.

## Périmètre et travail

- **EF-12.2** — L’audience proposée lors de la rédaction peut être changée pour une publication donnée. Les valeurs illustrées dans la maquette ne sont pas des réglages universels.

## Dépendances et décisions

- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-21 · Blocage et masquage](../fonctionnalites/f-21-blocage-et-masquage.md)
- [A-11 · Quelle audience par défaut et quels champs de profil ?](./t-00-11-faire-valider-a-11-quelle-audience-par-defaut-et-quels-champs-de-profil.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-12.1** — L’audience choisie pour un post ne modifie pas automatiquement la préférence par défaut.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
