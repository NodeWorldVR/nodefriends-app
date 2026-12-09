# T-06.02 — Raccorder l’envoi de commentaire et les actions du détail

- **Fonctionnalité :** [F-06 · Réactions, commentaires et partage](../fonctionnalites/f-06-interactions.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** Socle bêta
- **État :** Partiel : envoi, réglage, réponses, édition et retrait raccordés ; J’aime raccordé ; partage et Enregistrés à poursuivre
- **Références :** [SPEC-06 · Réactions, commentaires et partage](../specs/spec-06-interactions.md) · [Sommaire des tâches](README.md)

## Objectif

Raccorder l’envoi de commentaire et les actions du détail.

## Périmètre et travail

- **EF-06.2** — Le détail propose aimer, commenter, partager et enregistrer. Les commentaires affichent leur auteur et les actions visibles « J’aime » et « Répondre ».

- **EF-34.6** — **Confirmé.** Les nouveaux commentaires sont fermés par défaut. L’auteur peut les ouvrir à ses amis ou à tous les membres connectés autorisés à voir la publication, sans élargir l’audience du post. Les commentaires déjà publiés restent lisibles par le même public que le post, y compris sans compte pour un post Public, même après fermeture des nouveaux envois.

## Dépendances et décisions

- [F-05 · Détail d’une publication](../fonctionnalites/f-05-detail-publication.md)
- [F-34 · Vies des commentaires et des réactions](../fonctionnalites/f-34-commentaires-et-reactions.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-06.2** — Une réponse non envoyée n’apparaît pas dans la liste ; le partage ne modifie pas l’audience du post.

**Recette locale.** Fermé par défaut ; réglage réservé à l’auteur ; ami admis et non-ami refusé en mode Amis ; non-ami autorisé sur un post Public en mode Membres ; refus après fermeture sans perdre la saisie ; lecture des commentaires publics préservée pour les visiteurs. Playwright vérifie une réponse à un seul niveau, l’édition et le retrait réservés à l’auteur, le remplacement du texte retiré par un repère et la conservation des réponses, y compris sans compte pour un post Public. Le J’aime est vérifié sur les commentaires et leurs réponses, après fermeture des envois et après retrait d’un commentaire. Le partage n’est pas couvert ici.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
