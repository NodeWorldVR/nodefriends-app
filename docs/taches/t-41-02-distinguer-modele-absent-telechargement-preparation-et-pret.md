# T-41.02 — Distinguer modèle absent, téléchargement, préparation et prêt

- **Fonctionnalité :** [F-41 · IA locale : disponibilité, choix et indisponibilité](../fonctionnalites/f-41-ia-locale-cycle-et-garde-fous.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** Lot à arbitrer ; contrainte locale confirmée
- **État :** À préparer ; effets finaux à confirmer via les arbitrages liés
- **Références :** [SPEC-41 · IA locale : disponibilité, choix et indisponibilité](../specs/spec-41-ia-locale-cycle-et-garde-fous.md) · [Sommaire des tâches](README.md)

## Objectif

Distinguer modèle absent, téléchargement, préparation et prêt.

## Périmètre et travail

- **EF-41.2** — **Confirmé.** « Conditions de compatibilité » se trouve sous « Télécharger le modèle », fermé par défaut si compatible, ouvert sinon ; aucun badge de compatibilité.
- **EF-41.3** — **Proposition MVP si la fonction est retenue au lot initial.** Distinguer modèle à télécharger, téléchargement ou préparation en cours, modèle prêt et échec. Ne pas lancer le téléchargement à la seule ouverture du réglage.

## Dépendances et décisions

- [A-10 · Quel premier usage de l’IA locale ?](./t-00-10-faire-valider-a-10-quel-premier-usage-de-lia-locale.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-41.1** — Étant donné un appareil non compatible, quand la page s’ouvre, alors le téléchargement est indisponible et l’accordéon ouvert par défaut.
- [ ] **CA-41.2** — Étant donné un appareil compatible, quand la page s’ouvre, alors l’accordéon est fermé et la page n’affiche pas de badge.
- [ ] **CA-41.3** — Quand un téléchargement n’a pas été déclenché par le membre, alors l’ouverture de la page ne lance rien (proposition).
- [ ] **CA-41.5** — Étant donné un modèle en préparation, quand le téléchargement atteint sa fin mais que le modèle n’est pas prêt, alors l’interface ne prétend pas qu’il est déjà utilisable (proposition).

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
