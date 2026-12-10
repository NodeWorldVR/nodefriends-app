# T-04.03 — Relier Publier et Enregistrer le brouillon aux résultats distincts

- **Fonctionnalité :** [F-04 · Créer une publication](../fonctionnalites/f-04-creation-publication.md)
- **Type :** Recette / consolidation
- **Lot indicatif :** Socle bêta
- **État :** Enregistrement privé et publication distincts, vérifiés en local
- **Références :** [SPEC-04 · Créer une publication](../specs/spec-04-creation-publication.md) · [Sommaire des tâches](README.md)

## Objectif

Relier Publier et Enregistrer le brouillon aux résultats distincts.

## Périmètre et travail

- **EF-04.3** — « Publier » et « Enregistrer le brouillon » sont deux actions séparées. Un brouillon n’est pas une publication visible par son audience.

## Dépendances et décisions

- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-22 · Brouillons et cycle de publication](../fonctionnalites/f-22-brouillons-et-cycle-publication.md)
- [F-23 · Médias et accessibilité](../fonctionnalites/f-23-medias-et-accessibilite.md)
- [A-02 · Quels comptes servent à se connecter ?](./t-00-02-faire-valider-a-02-quels-comptes-servent-a-se-connecter.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-04.1** — Une publication texte seule est possible.
- [x] **CA-04.3** — Le brouillon n’apparaît pas dans le fil comme une publication.

**Recette locale.** Même avec l’audience Public sélectionnée, enregistrer un brouillon ne crée aucun post et ne l’ajoute pas au fil, y compris au fil de son auteur. Le lien du brouillon ne l’ouvre pas pour un autre membre. Si la publication échoue à cause d’un média indisponible, le texte saisi et le brouillon restent disponibles. Après retrait du média, publier crée exactement un post texte sans pièce jointe, accessible publiquement ; le brouillon est consommé. Les photos ordonnées, le retour au brouillon et les médias publiés sont contrôlés par les scénarios du panneau Médias et du cycle de publication.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
