# T-06.03 — Recetter annulation de réaction et commentaire non envoyé

- **Fonctionnalité :** [F-06 · Réactions, commentaires et partage](../fonctionnalites/f-06-interactions.md)
- **Type :** Recette
- **Lot indicatif :** Socle bêta
- **État :** Terminé avec recette locale
- **Références :** [SPEC-06 · Réactions, commentaires et partage](../specs/spec-06-interactions.md) · [Sommaire des tâches](README.md)

## Objectif

Recetter annulation de réaction et commentaire non envoyé.

## Périmètre et travail

- **EF-06.1** — Le fil Classique présente un sélecteur de réactions sur le premier post dans la maquette dédiée. « J’adore » est survolé, pas encore appliqué.
- **EF-06.2** — Le détail propose aimer, commenter, partager et enregistrer. Les commentaires affichent leur auteur et les actions visibles « J’aime » et « Répondre ».
- **EF-06.3** — Le champ « Écrire un commentaire… » permet de préparer une réponse sans lui donner l’apparence d’un commentaire déjà envoyé.

## Dépendances et décisions

- [T-06.01 · Intégrer le sélecteur avec aperçu et confirmation séparés](./t-06-01-integrer-le-selecteur-avec-apercu-et-confirmation-separes.md)
- [T-06.02 · Raccorder l’envoi de commentaire et les actions du détail](./t-06-02-raccorder-lenvoi-de-commentaire-et-les-actions-du-detail.md)
- [F-05 · Détail d’une publication](../fonctionnalites/f-05-detail-publication.md)
- [F-34 · Vies des commentaires et des réactions](../fonctionnalites/f-34-commentaires-et-reactions.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-06.1** — Survoler « J’adore » ne modifie ni la réaction ni le compteur.
- [x] **CA-06.2** — Une réponse non envoyée n’apparaît pas dans la liste ; le partage ne modifie pas l’audience du post.

**Résultat.** Playwright vérifie l’ouverture clavier, le survol sans écriture et la fermeture par Échap. Un commentaire saisi sans envoi et un envoi refusé restent distincts des éléments publiés. Le lien et le repartage ne rendent pas un post Amis public. Voir [E2E-16](../qualite/e2e/e2e-16.md).

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
