# T-16.03 — Couvrir déconnexion, expiration et reprise d’accès

- **Fonctionnalité :** [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- **Type :** Recette / consolidation
- **Lot indicatif :** Socle bêta ; identité à arbitrer
- **État :** À préparer ; effets finaux à confirmer via les arbitrages liés
- **Références :** [SPEC-16 · Inscription et accès](../specs/spec-16-inscription-et-acces.md) · [Sommaire des tâches](README.md)

## Objectif

Couvrir déconnexion, expiration et reprise d’accès.

## Périmètre et travail

- **EF-16.3** — **Proposition MVP.** Un accès refusé ou interrompu laisse la personne hors session, montre un message exploitable et permet de réessayer ou de revenir à l’accueil. Le message ne confirme pas l’existence d’un compte à un tiers.
- **EF-16.4** — **Proposition MVP.** La déconnexion termine l’accès aux vues réservées. Après actualisation ou retour arrière, le contenu privé n’est plus affiché à une personne sans session.

## Dépendances et décisions

- [A-02 · Quels comptes servent à se connecter ?](./t-00-02-faire-valider-a-02-quels-comptes-servent-a-se-connecter.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-16.4** — Étant donné deux échecs d’accès de même catégorie pour un compte inconnu et un compte connu, quand le résultat est affiché, alors le message ne permet pas de les distinguer et propose de réessayer.
- [ ] **CA-16.5** — Étant donné un membre sur une page réservée, quand il se déconnecte puis actualise cette page, alors aucun contenu réservé ne s’affiche.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
