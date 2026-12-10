# T-34.02 — Définir envoi et retrait d’un commentaire et sort de ses réponses

- **Fonctionnalité :** [F-34 · Vies des commentaires et des réactions](../fonctionnalites/f-34-commentaires-et-reactions.md)
- **Type :** Cadrage fonctionnel
- **Lot indicatif :** Socle bêta puis extensions
- **État :** Envoi refusé et retrait des commentaires recettés localement
- **Références :** [SPEC-34 · Vies des commentaires et des réactions](../specs/spec-34-commentaires-et-reactions.md) · [Sommaire des tâches](README.md)

## Objectif

Définir envoi et retrait d’un commentaire et sort de ses réponses.

## Périmètre et travail

- **EF-34.2** — **Confirmé.** La page de détail montre un champ de commentaire et des actions « J’aime » et « Répondre » sous les commentaires.
- **EF-34.4** — **Confirmé.** Un commentaire publié est distinct de la saisie non envoyée. Son auteur peut le modifier ou le retirer. S’il a des réponses, « Commentaire supprimé » remplace son texte et les réponses sont conservées. Il n’y a qu’un niveau de réponse.
- **EF-34.5** — **Proposition après MVP.** Les réponses au-delà du premier niveau et l’historique public des modifications sont hors MVP. Les mentions avec contrôle d’accès sont incluses dès le MVP et détaillées dans SPEC-40.

## Dépendances et décisions

- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-22 · Brouillons et cycle de publication](../fonctionnalites/f-22-brouillons-et-cycle-publication.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-34.3** — Étant donné un envoi refusé, quand le membre revient au champ, alors le texte non confirmé est distinct des commentaires effectivement envoyés (proposition).
- [x] **CA-34.5** — Étant donné un commentaire retiré, quand un membre ouvre son ancien lien, alors le texte retiré n’est pas montré (proposition).

**Périmètre de la preuve.** Une rédaction refusée reste identifiable dans son champ. L’ancien lien d’un commentaire retiré ne révèle plus le texte ; les réponses restent accessibles si leurs droits le permettent. Le marqueur de commentaire supprimé ne recrée pas le contenu.

## Livrable attendu

Obtenir une règle produit écrite avec son périmètre, ou documenter le blocage. Mettre à jour les exigences concernées sans convertir une proposition en décision.
