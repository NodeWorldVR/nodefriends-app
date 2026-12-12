# T-22.02 — Raccorder la reprise et la transition vers une publication unique

- **Fonctionnalité :** [F-22 · Brouillons et cycle de publication](../fonctionnalites/f-22-brouillons-et-cycle-publication.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** Socle bêta
- **État :** Réalisé et vérifié en SSR local, avec PostgreSQL jetable et Chromium
- **Références :** [SPEC-22 · Brouillons et cycle de publication](../specs/spec-22-brouillons-et-cycle-publication.md) · [Sommaire des tâches](README.md)

## Objectif

Raccorder la reprise et la transition vers une publication unique.

## Périmètre et travail

- **EF-22.1** — Confirmé.** Le formulaire permet de rédiger un texte, d’ajouter des médias facultatifs, de choisir une audience et d’utiliser distinctement **Publier** ou **Enregistrer le brouillon**.
- **EF-22.3 — Confirmé.** Une publication réussie ouvre son détail et consomme le brouillon. Après une coupure sans confirmation, **Réessayer sans doublon** poursuit la même tentative, sans renvoi automatique.
- **EF-22.5** — Après MVP.** Évaluer planification et historique d’édition séparément ; aucune date de publication future n’est promise.

## Dépendances et décisions

- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [A-11 · Quelle audience par défaut et quels champs de profil ?](./t-00-11-faire-valider-a-11-quelle-audience-par-defaut-et-quels-champs-de-profil.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-22.1** — Étant donné un texte sans média, quand l’auteur le publie avec une audience, alors le post est visible aux lecteurs autorisés.
- [x] **CA-22.4** — Étant donné une publication en traitement, quand l’auteur répète l’action, alors un seul post et aucun brouillon résiduel sont visibles après succès.

- [E2E-30](../qualite/e2e/e2e-30.md) : pertes avant et après écriture, deux envois volontaires identiques, brouillon consommé, concurrence et quota.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
