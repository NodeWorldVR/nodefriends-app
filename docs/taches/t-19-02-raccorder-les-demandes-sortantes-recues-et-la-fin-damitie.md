# T-19.02 — Raccorder les demandes sortantes, reçues et la fin d’amitié

- **Fonctionnalité :** [F-19 · Relations et invitations entre membres](../fonctionnalites/f-19-relations-et-invitations.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** Socle bêta
- **État :** À faire, dans le périmètre et le lot retenus
- **Références :** [SPEC-19 · Relations et invitations entre membres](../specs/spec-19-relations-et-invitations.md) · [Sommaire des tâches](README.md)

## Objectif

Raccorder les demandes sortantes, reçues et la fin d’amitié.

## Périmètre et travail

- **EF-19.3** — **Proposition MVP.** Le destinataire peut accepter ou refuser une demande reçue. Après acceptation, la relation apparaît pour les deux membres ; après refus, la demande n’est plus traitable.
- **EF-19.4** — **Proposition MVP.** Le demandeur peut annuler une demande encore en attente. Un membre peut retirer une amitié ; les deux vues cessent alors de considérer les personnes comme amies.

## Dépendances et décisions

- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-19.3** — Étant donné une demande reçue et active, quand B l’accepte, alors la demande disparaît de sa liste et A comme B voient l’amitié.
- [ ] **CA-19.4** — Étant donné que B a refusé la demande, quand un écran ancien tente une acceptation, alors aucune amitié n’est créée.
- [ ] **CA-19.5** — Étant donné qu’A a annulé sa demande, quand B rouvre sa liste, alors il ne peut plus l’accepter.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
