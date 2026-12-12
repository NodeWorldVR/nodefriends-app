# T-36.01 — Valider les règles d’éligibilité d’un Short

- **Fonctionnalité :** [F-36 · Shorts : lecture, éligibilité et retour](../fonctionnalites/f-36-shorts-lecture-et-publication.md)
- **Type :** Cadrage fonctionnel
- **Lot indicatif :** MVP public proposé ; lot à confirmer
- **État :** Règles de format validées, contrôles locaux exécutés ; import lourd aux limites à recetter
- **Références :** [SPEC-36 · Shorts : lecture, éligibilité et retour](../specs/spec-36-shorts-lecture-et-publication.md) · [Sommaire des tâches](README.md)

## Objectif

Valider les règles d’éligibilité d’un Short.

## Périmètre et travail

- **EF-36.2** — **Confirmé.** Le compositeur affiche l’option « Short » séparément de « Vidéo ».
- **EF-36.4** — **Proposition MVP.** Un fichier non accepté comme Short ne devient pas automatiquement un post vidéo. L’auteur peut ajuster son choix sans confondre échec et réussite.
- **EF-36.5** — **Confirmé.** Admettre un Short MP4 vertical 9:16, de 90 s et 150 Mo maximum.

- Décision appliquée : Les Shorts verticaux sont confirmés au MVP avec leur lecteur distinct ; MP4 vertical 9:16, 90 s et 150 Mo maximum. Le MP4 utilise H.264 et éventuellement AAC ; les formats incompatibles sont refusés (ADR-020).

## Dépendances et décisions

- [ADR-020](../adrs/adr-020-medias-du-mvp.md)

- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-23 · Médias et accessibilité](../fonctionnalites/f-23-medias-et-accessibilite.md)
- [A-05 · Quel périmètre média pour le premier lancement ?](./t-00-05-faire-valider-a-05-quel-perimetre-media-pour-le-premier-lancement.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-36.4** — Étant donné un média refusé, quand l’auteur essaie de le publier comme Short, alors l’écran ne le confirme pas comme publié (proposition).

- [ ] **Recette de l’arbitrage** — Accepter un MP4 vertical 9:16 aux limites de 90 s et 150 Mo ; tester séparément un dépassement de durée, de poids, un MP4 hors 9:16 et un fichier non MP4.

**Périmètre de la preuve.** La vidéo H.264 MP4 au ratio 9:16 et audio éventuel AAC est testée en local, ainsi que le refus horizontal et le contrôle de durée/poids. La recette d’un fichier de 150 Mo pile n’a pas été exécutée de bout en bout.

## Livrable attendu

Obtenir une règle produit écrite avec son périmètre, ou documenter le blocage. Mettre à jour les exigences concernées sans convertir une proposition en décision.
