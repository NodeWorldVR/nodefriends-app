# T-09.02 — Ouvrir le bon historique dans la conversation sélectionnée

- **Fonctionnalité :** [F-09 · Messagerie](../fonctionnalites/f-09-messagerie.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** MVP public proposé
- **État :** Raccordé et vérifié en local avec Messenger simulé ; recette réelle en attente
- **Références :** [SPEC-09 · Messagerie](../specs/spec-09-messagerie.md) · [Sommaire des tâches](README.md)

## Objectif

Ouvrir le bon historique dans la conversation sélectionnée.

## Périmètre et travail

- [Interface et vérification · EF-09.2 · CA-09.2](../specs/spec-09-messagerie.md#interface-et-vérification)

- **EF-09.1** — Sur PC, liste des conversations avec recherche et aperçu, puis conversation sélectionnée avec historique et champ « Écrire un message… ».
- **EF-09.2** — Séparer le texte en cours de rédaction des messages envoyés. Appliquer la politique du service partagé Messenger et les effets du blocage.

- Décision appliquée : Lire l’historique partagé via le REST existant ; après blocage, garder la lecture seule et ne rien effacer. Réconcilier via REST après coupure du WebSocket.

## Dépendances et décisions

- [ADR-017](../adrs/adr-017-messagerie-partagee-et-blocage.md)

- [F-21 · Blocage et masquage](../fonctionnalites/f-21-blocage-et-masquage.md)
- [F-27 · Messagerie, droits et envoi](../fonctionnalites/f-27-messagerie-droits-et-envoi.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-09.1** — La colonne de droite montre uniquement la conversation sélectionnée.
- [ ] **CA-09.2** — Un compte non autorisé n’a pas accès à l’historique. Une tentative échouée n’apparaît pas comme envoyée.

- [ ] **Recette de l’arbitrage** — Ouvrir le même échange depuis les deux applications en staging ; après blocage, les anciens messages sont toujours lisibles et l’envoi est impossible.

**Recette locale.** Le fil et les intentions sont vérifiés via Playwright et PostgreSQL avec une API Messenger simulée et un WebSocket de test. L’envoi non confirmé conserve le texte et ne déclenche pas de second envoi à l’actualisation. Voir [E2E-12](../qualite/e2e/e2e-12.md). La recette réelle reste ouverte.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
