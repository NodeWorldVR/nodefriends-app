# T-40.01 — Distinguer résultat de recherche, suggestion et demande envoyée

- **Fonctionnalité :** [F-40 · Découverte sociale et mentions](../fonctionnalites/f-40-decouverte-sociale-et-mentions.md)
- **Type :** Cadrage et réalisation
- **Lot indicatif :** MVP pour la découverte ; extensions non retenues par défaut
- **État :** Vérifié en SSR local, avec NodeWorld simulé
- **Références :** [SPEC-40 · Découverte sociale et mentions](../specs/spec-40-decouverte-sociale-et-mentions.md) · [Sommaire des tâches](README.md)

## Objectif

Distinguer résultat de recherche, suggestion et demande envoyée.

## Périmètre et travail

- **EF-40.1** — **Confirmé.** La recherche de maquette propose des amis, groupes et publications ; « Commentaires et mentions » existe dans les réglages de notifications.
- **EF-40.2** — **Proposition MVP.** Découverte de personnes et d’espaces auxquels un membre a droit ; ne pas assimiler une suggestion de recherche à une invitation envoyée.

## Dépendances et décisions

- [F-19 · Relations et invitations entre membres](../fonctionnalites/f-19-relations-et-invitations.md)
- [F-24 · Recherche et découverte](../fonctionnalites/f-24-recherche-et-decouverte.md)
- [F-28 · Centre et préférences de notifications](../fonctionnalites/f-28-notifications-centre-et-preferences.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-40.1** — Quand le membre clique un résultat de recherche de personne, alors aucune demande d’ami n’est envoyée par simple consultation.

## Livrable attendu

[Recette Playwright](../../tests/e2e-db/search.spec.ts) : ouvrir le profil depuis un résultat ne crée aucune demande ; seul le clic sur **Ajouter en ami** en crée une. Aucun ajout de suggestions personnalisées, mentions ou abonnements.
