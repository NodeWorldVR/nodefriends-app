# T-19.01 — Définir les états et actions d’une demande réciproque

- **Fonctionnalité :** [F-19 · Relations et invitations entre membres](../fonctionnalites/f-19-relations-et-invitations.md)
- **Type :** Cadrage fonctionnel
- **Lot indicatif :** Socle bêta
- **État :** À cadrer ; ne vaut pas autorisation de trancher
- **Références :** [SPEC-19 · Relations et invitations entre membres](../specs/spec-19-relations-et-invitations.md) · [Sommaire des tâches](README.md)

## Objectif

Définir les états et actions d’une demande réciproque.

## Périmètre et travail

- **EF-19.1** — **Confirmé.** La destination « Amis » affiche des demandes et une liste d’amis, conformément au visuel desktop validé.
- **EF-19.2** — **Proposition MVP.** Envoyer une demande à un autre membre admissible crée une seule demande en attente ; répéter l’action ne duplique pas la demande. Une demande à soi-même n’est pas possible.
- **EF-19.5** — **Bloqué par arbitrage.** Décider du traitement des demandes croisées, des délais éventuels après refus, de l’expiration et des règles contre les sollicitations répétées.

## Dépendances et décisions

- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-19.1** — Étant donné le layout desktop connecté, quand le membre ouvre « Amis », alors il voit les demandes et la liste d’amis.
- [ ] **CA-19.2** — Étant donné qu’A et B ne sont pas amis, quand A envoie deux fois la même demande, alors B ne reçoit qu’une demande en attente.
- [ ] **CA-19.3** — Étant donné une demande reçue et active, quand B l’accepte, alors la demande disparaît de sa liste et A comme B voient l’amitié.

## Livrable attendu

Obtenir une règle produit écrite avec son périmètre, ou documenter le blocage. Mettre à jour les exigences concernées sans convertir une proposition en décision.
