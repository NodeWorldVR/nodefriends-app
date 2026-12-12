# T-09.01 — Afficher et filtrer les conversations et leurs aperçus

- **Fonctionnalité :** [F-09 · Messagerie](../fonctionnalites/f-09-messagerie.md)
- **Type :** Cadrage et réalisation
- **Lot indicatif :** MVP public proposé
- **État :** Raccordé et vérifié en local avec Messenger simulé ; recette réelle en attente
- **Références :** [SPEC-09 · Messagerie](../specs/spec-09-messagerie.md) · [Sommaire des tâches](README.md)

## Objectif

Afficher et filtrer les conversations et leurs aperçus.

## Périmètre et travail

- **EF-09.1** — Sur PC, liste des conversations avec recherche et aperçu, puis conversation sélectionnée avec historique et champ « Écrire un message… ».

- Décision appliquée : Charger les conversations partagées via le REST Messenger existant et utiliser le WebSocket existant pour suivre les événements ; aucune base de messages séparée.

## Dépendances et décisions

- [ADR-017](../adrs/adr-017-messagerie-partagee-et-blocage.md)

- [F-21 · Blocage et masquage](../fonctionnalites/f-21-blocage-et-masquage.md)
- [F-27 · Messagerie, droits et envoi](../fonctionnalites/f-27-messagerie-droits-et-envoi.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-09.1** — La colonne de droite montre uniquement la conversation sélectionnée.

- [ ] **Recette de l’arbitrage** — Comparer les conversations du même compte dans les deux applications en staging, puis confirmer qu’un événement reçu concerne la conversation attendue.

**Recette locale.** Le fil et les intentions sont vérifiés via Playwright et PostgreSQL avec une API Messenger simulée et un WebSocket de test. L’envoi non confirmé conserve le texte et ne déclenche pas de second envoi à l’actualisation. Voir [E2E-12](../qualite/e2e/e2e-12.md). La recette réelle reste ouverte.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
