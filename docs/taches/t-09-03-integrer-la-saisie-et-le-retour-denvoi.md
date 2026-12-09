# T-09.03 — Intégrer la saisie et le retour d’envoi

- **Fonctionnalité :** [F-09 · Messagerie](../fonctionnalites/f-09-messagerie.md)
- **Type :** Recette / consolidation
- **Lot indicatif :** MVP public proposé
- **État :** Raccordé et vérifié en local avec Messenger simulé ; recette réelle en attente
- **Références :** [SPEC-09 · Messagerie](../specs/spec-09-messagerie.md) · [Sommaire des tâches](README.md)

## Objectif

Intégrer la saisie et le retour d’envoi.

## Périmètre et travail

- **EF-09.2** — Séparer le texte en cours de rédaction des messages envoyés. Appliquer la politique du service partagé Messenger et les effets du blocage.

- Décision appliquée : Appliquer les droits Messenger : amis directs, demande entre non-amis, échange accepté inscriptible après fin d’amitié hors blocage.

## Dépendances et décisions

- [ADR-017](../adrs/adr-017-messagerie-partagee-et-blocage.md)

- [F-21 · Blocage et masquage](../fonctionnalites/f-21-blocage-et-masquage.md)
- [F-27 · Messagerie, droits et envoi](../fonctionnalites/f-27-messagerie-droits-et-envoi.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-09.2** — Un compte non autorisé n’a pas accès à l’historique. Une tentative échouée n’apparaît pas comme envoyée.

- [ ] **Recette de l’arbitrage** — En staging, envoyer directement entre amis, vérifier la demande non-ami et le refus dans les deux sens après blocage.

**Recette locale.** Le fil et les intentions sont vérifiés via Playwright et PostgreSQL avec une API Messenger simulée et un WebSocket de test. L’envoi non confirmé conserve le texte et ne déclenche pas de second envoi à l’actualisation. Voir [E2E-12](../qualite/e2e/e2e-12.md). La recette réelle reste ouverte.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
