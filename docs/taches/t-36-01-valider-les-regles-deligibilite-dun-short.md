# T-36.01 — Valider les règles d’éligibilité d’un Short

- **Fonctionnalité :** [F-36 · Shorts : lecture, éligibilité et retour](../fonctionnalites/f-36-shorts-lecture-et-publication.md)
- **Type :** Cadrage fonctionnel
- **Lot indicatif :** MVP public proposé ; lot à confirmer
- **État :** À cadrer ou réaliser selon le périmètre validé ; points ouverts à arbitrer
- **Références :** [SPEC-36 · Shorts : lecture, éligibilité et retour](../specs/spec-36-shorts-lecture-et-publication.md) · [Sommaire des tâches](README.md)

## Objectif

Valider les règles d’éligibilité d’un Short.

## Périmètre et travail

- **EF-36.2** — **Confirmé.** Le compositeur affiche l’option « Short » séparément de « Vidéo ».
- **EF-36.4** — **Proposition MVP.** Un fichier non accepté comme Short ne devient pas automatiquement un post vidéo. L’auteur peut ajuster son choix sans confondre échec et réussite.
- **EF-36.5** — **Bloqué par arbitrage.** Limites de durée, détails de cadrage et formats acceptés ; lecture automatique, son initial, sous-titres et reprise après interruption.

- Décision appliquée : Les Shorts verticaux sont confirmés au MVP avec leur lecteur distinct ; la durée, la taille et la matrice conteneurs/codecs restent à valider.

## Dépendances et décisions

- [ADR-020](../adrs/adr-020-medias-du-mvp.md)

- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-23 · Médias et accessibilité](../fonctionnalites/f-23-medias-et-accessibilite.md)
- [A-05 · Quel périmètre média pour le premier lancement ?](./t-00-05-faire-valider-a-05-quel-perimetre-media-pour-le-premier-lancement.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-36.4** — Étant donné un média refusé, quand l’auteur essaie de le publier comme Short, alors l’écran ne le confirme pas comme publié (proposition).

- [ ] **Recette de l’arbitrage** — Vérifier le parcours Short vertical distinct de la vidéo classique ; ne tester les seuils chiffrés qu’après décision.

## Livrable attendu

Obtenir une règle produit écrite avec son périmètre, ou documenter le blocage. Mettre à jour les exigences concernées sans convertir une proposition en décision.
