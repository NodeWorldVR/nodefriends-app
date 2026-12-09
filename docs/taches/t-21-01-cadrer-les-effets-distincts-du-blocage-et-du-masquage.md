# T-21.01 — Cadrer les effets distincts du blocage et du masquage

- **Fonctionnalité :** [F-21 · Blocage et masquage](../fonctionnalites/f-21-blocage-et-masquage.md)
- **Type :** Cadrage fonctionnel
- **Lot indicatif :** Socle bêta puis extensions
- **État :** Périmètre du blocage partagé validé ; masquage personnel distinct
- **Références :** [SPEC-21 · Blocage et masquage](../specs/spec-21-blocage-et-masquage.md) · [Sommaire des tâches](README.md)

## Objectif

Cadrer les effets distincts du blocage et du masquage.

## Périmètre et travail

- **EF-21.1** — **Proposition MVP.** Si la personne choisit « Bloquer », l’interface distingue cette action du masquage et indique avant validation les interactions affectées. Annuler ne modifie aucun état.
- **EF-21.5** — Voir le périmètre confirmé et les points ouverts dans l’ADR lié.

- Décision appliquée : Le blocage met fin à l’amitié et interdit nouveaux messages et demandes ; profils/posts sont masqués réciproquement entre comptes connectés, même dans un groupe commun ; historique en lecture seule. Distinguer le masquage personnel et le signalement.

## Dépendances et décisions

- [ADR-017](../adrs/adr-017-messagerie-partagee-et-blocage.md)

- [F-19 · Relations et invitations entre membres](../fonctionnalites/f-19-relations-et-invitations.md)
- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [A-03 · Que doit faire un blocage ?](./t-00-03-faire-valider-a-03-que-doit-faire-un-blocage.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-21.1** — Étant donné un membre qui ouvre « Bloquer », quand il annule la confirmation, alors son état relationnel ne change pas.
- [ ] **CA-21.3** — Étant donné deux membres soumis à la règle de blocage, quand l’un essaie d’envoyer un nouveau message direct, alors aucun message n’apparaît comme transmis au destinataire.

- [ ] **Recette de l’arbitrage** — Annuler la confirmation ne change rien ; après validation du blocage, les conséquences prévues apparaissent.

## Livrable attendu

Le blocage est partagé avec NodeWorld VR et Messenger via l’API officielle de NodeWorld. Le membre peut bloquer depuis Amis, une conversation ou une publication connectée. Avant confirmation, NodeFriends annonce les effets sur les trois services. Les demandes d’amis déjà enregistrées chez NodeWorld sont retirées avec l’amitié. Le déblocage s’effectue dans **Paramètres → Confidentialité → Comptes bloqués**, sans restaurer l’amitié. Aucune seconde liste locale n’est créée.
