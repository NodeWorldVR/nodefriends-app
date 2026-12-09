# T-19.02 — Raccorder les demandes sortantes, reçues et la fin d’amitié

- **Fonctionnalité :** [F-19 · Relations et invitations entre membres](../fonctionnalites/f-19-relations-et-invitations.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** Socle bêta
- **État :** Implémenté et testé en local ; raccordement réel à recetter
- **Références :** [SPEC-19 · Relations et invitations entre membres](../specs/spec-19-relations-et-invitations.md) · [Sommaire des tâches](README.md)

## Objectif

Raccorder les demandes sortantes, reçues et la fin d’amitié.

## Périmètre et travail

- **EF-19.3** — **Validé : mêmes règles que NodeWorld.** Le destinataire peut accepter ou refuser une demande reçue. Après acceptation, la relation apparaît pour les deux membres ; après refus, la demande n’est plus traitable.
- **EF-19.4** — **Validé : mêmes règles que NodeWorld.** Le demandeur peut annuler une demande encore en attente. Un membre peut retirer une amitié ; les deux vues cessent alors de considérer les personnes comme amies.

- Décision appliquée : La fin d’amitié et le blocage ont des effets différents : la fin d’amitié n’empêche pas à elle seule l’envoi dans un fil Messenger déjà accepté.

## Dépendances et décisions

- [ADR-017](../adrs/adr-017-messagerie-partagee-et-blocage.md)

- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-19.3** — Étant donné une demande reçue et active, quand B l’accepte, alors la demande disparaît de sa liste et A comme B voient l’amitié.
- [ ] **CA-19.4** — Étant donné que B a refusé la demande, quand un écran ancien tente une acceptation, alors aucune amitié n’est créée.
- [ ] **CA-19.5** — Étant donné qu’A a annulé sa demande, quand B rouvre sa liste, alors il ne peut plus l’accepter.

- [ ] **Recette de l’arbitrage** — Mettre fin à l’amitié, puis bloquer : l’ancien échange est d’abord inscriptible, puis en lecture seule.

## Résultats locaux

L’écran « Amis » lit la liste et les demandes de NodeWorld. Le formulaire envoie une demande depuis NodeFriends à partir du pseudo NodeWorld. Il permet aussi d’accepter, refuser, annuler ou retirer une relation via l’API existante, sans copie des relations.

Playwright a exécuté le parcours réel SSR avec deux sessions PostgreSQL et une API NodeWorld simulée : envoi, doublon refusé, annulation et refus suivis d’une tentative obsolète, acceptation manuelle et croisée, retrait. Un compte invité avec un refus simulé de l’API conserve son accès au fil. Ne pas cocher la recette réelle de Messenger, de l’admission ou des amitiés en staging.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
