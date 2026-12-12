# T-29.01 — Proposer le signalement depuis les surfaces retenues

- **Fonctionnalité :** [F-29 · Signalements](../fonctionnalites/f-29-signalements.md)
- **Type :** Cadrage et réalisation
- **Lot indicatif :** Bêta fermée puis MVP public proposé
- **État :** Formulaire et entrées raccordés, recette locale ; revue et pièces jointes historiques à faire
- **Références :** [SPEC-29 · Signalements](../specs/spec-29-signalements.md) · [Sommaire des tâches](README.md)

## Objectif

Proposer le signalement depuis les surfaces retenues.

## Périmètre et travail

- **EF-29.1** — **Confirmé pour le MVP.** Signaler tout type de contenu depuis son point d’accès autorisé : publication, média, commentaire, profil, groupe ou message Messenger. La cible affichée est l’objet sélectionné, pas automatiquement son auteur.
- **EF-29.2** — **Confirmé pour le MVP.** Afficher la cible et demander un motif obligatoire, avec un champ de détails facultatif. Annuler avant confirmation ne transmet aucun dossier.
- **EF-29.5** — **Proposition après MVP :** Proposer au déclarant un suivi ou une notification de mise à jour dont le contenu ne révèle pas la situation privée ou les sanctions précises concernant d’autres comptes.

**Messenger :** avant de confirmer l’envoi à la modération, le signalant voit le message signalé et les éléments de contexte qu’il a choisis : jusqu’à cinq autres messages de la même conversation. Aucun message non sélectionné n’est joint. Les extraits sont réservés à l’équipe de modération NodeFriends et supprimés 30 jours après la clôture définitive du dossier, après recours s’il y en a un.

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
