# T-29.01 — Proposer le signalement depuis les surfaces retenues

- **Fonctionnalité :** [F-29 · Signalements](../fonctionnalites/f-29-signalements.md)
- **Type :** Cadrage et réalisation
- **Lot indicatif :** Bêta fermée puis MVP public proposé
- **État :** À préparer ; effets finaux à confirmer via les arbitrages liés
- **Références :** [SPEC-29 · Signalements](../specs/spec-29-signalements.md) · [Sommaire des tâches](README.md)

## Objectif

Proposer le signalement depuis les surfaces retenues.

## Périmètre et travail

- **EF-29.1** — **Proposition MVP :** Réunir au minimum les signalements de publication, commentaire et compte. Le choix des autres cibles (groupe, conversation, message privé) est un arbitrage ; ne pas afficher de commande qui ne conduit pas à un traitement prévu.
- **EF-29.2** — **Proposition MVP :** Avant l’envoi, afficher le type d’objet visé et demander un motif. Si un commentaire est proposé, indiquer à quoi il sert. L’abandon avant envoi ne crée pas de dossier.
- **EF-29.5** — **Proposition après MVP :** Proposer au déclarant un suivi ou une notification de mise à jour dont le contenu ne révèle pas la situation privée ou les sanctions précises concernant d’autres comptes.

## Dépendances et décisions

- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [A-08 · Qui modère, avec quels pouvoirs et quel recours ?](./t-00-08-faire-valider-a-08-qui-modere-avec-quels-pouvoirs-et-quel-recours.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-29.1** — **Étant donné** que un membre consulte une publication signalable, **quand** il ouvre le formulaire depuis ce post, **alors** la cible indiquée est le post et non le compte.
- [ ] **CA-29.2** — **Étant donné** que un formulaire est ouvert sans motif, **quand** le membre essaie de l’envoyer, **alors** il obtient une aide et aucun dossier confirmé.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
