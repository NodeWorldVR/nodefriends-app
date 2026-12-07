# T-09.02 — Ouvrir le bon historique dans la conversation sélectionnée

- **Fonctionnalité :** [F-09 · Messagerie](../fonctionnalites/f-09-messagerie.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** MVP public proposé
- **État :** À faire, dans le périmètre et le lot retenus
- **Références :** [SPEC-09 · Messagerie](../specs/spec-09-messagerie.md) · [Sommaire des tâches](README.md)

## Objectif

Ouvrir le bon historique dans la conversation sélectionnée.

## Périmètre et travail

- **EF-09.1** — Sur PC, liste des conversations avec recherche et aperçu, puis conversation sélectionnée avec historique et champ « Écrire un message… ».
- **EF-09.2** — Séparer le texte en cours de rédaction des messages envoyés. Respecter les restrictions de messagerie définies en Confidentialité.

## Dépendances et décisions

- [F-21 · Blocage et masquage](../fonctionnalites/f-21-blocage-et-masquage.md)
- [F-27 · Messagerie, droits et envoi](../fonctionnalites/f-27-messagerie-droits-et-envoi.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-09.1** — La colonne de droite montre uniquement la conversation sélectionnée.
- [ ] **CA-09.2** — Un compte non autorisé n’a pas accès à l’historique. Une tentative échouée n’apparaît pas comme envoyée.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
