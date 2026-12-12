# T-34.01 — Définir la vie d’une réaction de l’aperçu au retrait

- **Fonctionnalité :** [F-34 · Vies des commentaires et des réactions](../fonctionnalites/f-34-commentaires-et-reactions.md)
- **Type :** Cadrage fonctionnel
- **Lot indicatif :** Socle bêta puis extensions
- **État :** Aperçu, pose, remplacement et retrait d’une réaction recettés localement
- **Références :** [SPEC-34 · Vies des commentaires et des réactions](../specs/spec-34-commentaires-et-reactions.md) · [Sommaire des tâches](README.md)

## Objectif

Définir la vie d’une réaction de l’aperçu au retrait.

## Périmètre et travail

- **EF-34.1** — **Confirmé.** Le sélecteur Classique montre une réaction en cours (« J’adore » survolée). Ni le survol ni le déplacement du focus ne confirment un choix.
- **EF-34.3** — **Confirmé.** Parmi les six réactions proposées, un membre autorisé peut en appliquer une par post, la remplacer ou la retirer. Réessayer le même choix ne crée pas une seconde réaction.

## Dépendances et décisions

- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-22 · Brouillons et cycle de publication](../fonctionnalites/f-22-brouillons-et-cycle-publication.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-34.1** — Étant donné un post sans réaction du membre, quand celui-ci survole « J’adore » et ferme le sélecteur, alors son choix et le compteur restent inchangés.
- [x] **CA-34.2** — Étant donné une réaction appliquée, quand le membre la remplace, alors une seule réaction du membre est comptabilisée (proposition).

**Périmètre de la preuve.** Six réactions, une par membre et par publication. Survol/focus puis fermeture ne changent rien ; confirmation, remplacement et retrait sont couverts par la recette Amis.

## Livrable attendu

Obtenir une règle produit écrite avec son périmètre, ou documenter le blocage. Mettre à jour les exigences concernées sans convertir une proposition en décision.
