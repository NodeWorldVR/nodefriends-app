# T-04.03 — Relier Publier et Enregistrer le brouillon aux résultats distincts

- **Fonctionnalité :** [F-04 · Créer une publication](../fonctionnalites/f-04-creation-publication.md)
- **Type :** Recette / consolidation
- **Lot indicatif :** Socle bêta
- **État :** Deux actions distinctes disponibles et testées ; publication des pièces jointes en attente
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

- [ ] **CA-04.1** — Une publication texte seule est possible.
- [ ] **CA-04.3** — Le brouillon n’apparaît pas dans le fil comme une publication.

**Recette locale.** Le brouillon reste privé même avec une audience Public sélectionnée. Son auteur retrouve le texte, l’audience et les photos ordonnées au rechargement ; le destinataire d’un lien n’y a pas accès. La publication d’un brouillon texte retire le brouillon de façon atomique. Aucun accès de liste ou politique de conservation n’est décidé ici.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
