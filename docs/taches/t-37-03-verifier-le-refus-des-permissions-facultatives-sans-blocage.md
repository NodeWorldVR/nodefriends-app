# T-37.03 — Vérifier le refus des permissions facultatives sans blocage

- **Fonctionnalité :** [F-37 · Première utilisation et démarrage à vide](../fonctionnalites/f-37-parcours-de-demarrage.md)
- **Type :** Recette
- **Lot indicatif :** Socle bêta
- **État :** Vérifié en Chromium local et PostgreSQL jetable
- **Références :** [SPEC-37 · Première utilisation et démarrage à vide](../specs/spec-37-parcours-de-demarrage.md) · [Sommaire des tâches](README.md)

## Objectif

Vérifier le refus des permissions facultatives sans blocage.

## Périmètre et travail

- **EF-37.3** — **Proposition MVP.** Ne pas bloquer l’usage du réseau derrière une permission navigateur facultative, un import de contacts ou le téléchargement du modèle IA.

## Dépendances et décisions

- [T-37.01 · Définir la destination après le premier accès](./t-37-01-definir-la-destination-apres-le-premier-acces.md)
- [T-37.02 · Concevoir un démarrage utile sans amis ni publications](./t-37-02-concevoir-un-demarrage-utile-sans-amis-ni-publications.md)
- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [F-19 · Relations et invitations entre membres](../fonctionnalites/f-19-relations-et-invitations.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-37.2** — Étant donné que le membre ignore la permission navigateur, quand il continue, alors il peut lire le réseau sans l’activer (simulation Chromium).
- [x] **CA-37.3** — Étant donné un appareil incompatible avec l’IA, quand un membre rejoint NodeFriends, alors la première utilisation n’exige pas le modèle.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
