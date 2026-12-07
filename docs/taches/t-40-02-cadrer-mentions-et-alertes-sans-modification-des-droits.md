# T-40.02 — Cadrer mentions et alertes sans modification des droits

- **Fonctionnalité :** [F-40 · Découverte sociale et mentions](../fonctionnalites/f-40-decouverte-sociale-et-mentions.md)
- **Type :** Cadrage fonctionnel
- **Lot indicatif :** MVP pour la découverte ; extensions non retenues par défaut
- **État :** À cadrer ; ne vaut pas autorisation de trancher
- **Références :** [SPEC-40 · Découverte sociale et mentions](../specs/spec-40-decouverte-sociale-et-mentions.md) · [Sommaire des tâches](README.md)

## Objectif

Cadrer mentions et alertes sans modification des droits.

## Périmètre et travail

- **EF-40.1** — **Confirmé.** La recherche de maquette propose des amis, groupes et publications ; « Commentaires et mentions » existe dans les réglages de notifications.
- **EF-40.3** — **Proposition après MVP.** Suivre un compte sans amitié, sujets ou mots-dièse, fils publics et diffusion recommandée à étudier comme fonctions distinctes.
- **EF-40.4** — **Bloqué par arbitrage.** Qui peut mentionner qui, quel contenu le destinataire peut ouvrir, et quelles sources sont montrées par défaut.

## Dépendances et décisions

- [F-19 · Relations et invitations entre membres](../fonctionnalites/f-19-relations-et-invitations.md)
- [F-24 · Recherche et découverte](../fonctionnalites/f-24-recherche-et-decouverte.md)
- [F-28 · Centre et préférences de notifications](../fonctionnalites/f-28-notifications-centre-et-preferences.md)
- [A-03 · Que doit faire un blocage ?](./t-00-03-faire-valider-a-03-que-doit-faire-un-blocage.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-40.2** — Quand une personne est mentionnée dans un post auquel elle n’a pas accès, alors la mention ne lui accorde pas l’accès (proposition).
- [ ] **CA-40.3** — Quand un contenu mentionné devient inaccessible, alors l’ouverture d’une alerte ne montre pas le contenu masqué (proposition).

## Livrable attendu

Obtenir une règle produit écrite avec son périmètre, ou documenter le blocage. Mettre à jour les exigences concernées sans convertir une proposition en décision.
