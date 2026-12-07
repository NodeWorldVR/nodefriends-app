# T-12.03 — Intégrer l’accès aux comptes bloqués

- **Fonctionnalité :** [F-12 · Paramètres : Confidentialité](../fonctionnalites/f-12-parametres-confidentialite.md)
- **Type :** Recette / consolidation
- **Lot indicatif :** Socle bêta
- **État :** À préparer ; mise en œuvre et recette non réalisées
- **Références :** [SPEC-12 · Paramètres : Confidentialité](../specs/spec-12-parametres-confidentialite.md) · [Sommaire des tâches](README.md)

## Objectif

Intégrer l’accès aux comptes bloqués.

## Périmètre et travail

- **EF-12.1** — La page distingue visibilité du profil, audience par défaut des publications, demandes d’amis, nouveaux messages et comptes bloqués.

- Décision appliquée : Expliquer les effets du blocage : fin d’amitié, nouveaux messages et demandes interdits, historique en lecture seule.

## Dépendances et décisions

- [ADR-017](../adrs/adr-017-messagerie-partagee-et-blocage.md)

- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-21 · Blocage et masquage](../fonctionnalites/f-21-blocage-et-masquage.md)
- [A-03 · Que doit faire un blocage ?](./t-00-03-faire-valider-a-03-que-doit-faire-un-blocage.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-12.2** — Les contrôles de visibilité s’appliquent aussi lorsque quelqu’un tente d’accéder à un contenu par lien direct.

- [ ] **Recette de l’arbitrage** — Débloquer un compte puis vérifier que l’amitié antérieure n’est pas recréée.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
