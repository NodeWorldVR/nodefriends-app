# T-23.03 — Couvrir la réorganisation accessible et le média devenu indisponible

- **Fonctionnalité :** [F-23 · Médias et accessibilité](../fonctionnalites/f-23-medias-et-accessibilite.md)
- **Type :** Recette / consolidation
- **Lot indicatif :** Socle bêta
- **État :** Réorganisation clavier et correction d’un média indisponible vérifiées localement ; lecteur d’écran réel à recetter
- **Références :** [SPEC-23 · Médias et accessibilité](../specs/spec-23-medias-et-accessibilite.md) · [Sommaire des tâches](README.md)

## Objectif

Couvrir la réorganisation accessible et le média devenu indisponible.

## Périmètre et travail

- **EF-23.3** — **Proposition MVP.** Si un élément échoue ou est refusé, indiquer l’élément concerné et une correction possible sans perdre les médias valides ou le texte.
- **EF-23.4** — **Proposition MVP.** Permettre le retrait et la réorganisation au clavier sans glisser-déposer ; annoncer la position de chaque vignette et le résultat d’un déplacement.
- **EF-23.6** — **Après MVP.** Étudier la création et l’édition de sous-titres ou transcriptions automatiques séparément, sans promettre de service distant.

## Dépendances et décisions

- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-22 · Brouillons et cycle de publication](../fonctionnalites/f-22-brouillons-et-cycle-publication.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-23.4** — Étant donné la navigation au clavier, quand l’auteur déplace la dernière vignette en tête, alors l’ordre visible et annoncé correspondent.
- [ ] **CA-23.5** — Étant donné un lecteur d’écran, quand un lecteur ou un carrousel reçoit le focus, alors la fonction des commandes et, pour le carrousel, la position sont compréhensibles.

**Recette locale.** Le déplacement au clavier conserve le focus et annonce la nouvelle position (scénario accessibilité). Si un média cesse d’être disponible, le message indique sa position dans la sélection et invite à retirer ou remplacer seulement cet élément, sans afficher d’identifiant interne. Le test conserve le texte et les photos valides dans le même ordre, puis publie après retrait du média concerné. Le contrôle par un lecteur d’écran reste à faire.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
