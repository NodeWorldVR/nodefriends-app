# T-34.03 — Recetter le refus, la perte d’accès et les réessais d’interaction

- **Fonctionnalité :** [F-34 · Vies des commentaires et des réactions](../fonctionnalites/f-34-commentaires-et-reactions.md)
- **Type :** Recette
- **Lot indicatif :** Socle bêta puis extensions
- **État :** Refus, changement d’accès et liens de commentaires recettés localement
- **Références :** [SPEC-34 · Vies des commentaires et des réactions](../specs/spec-34-commentaires-et-reactions.md) · [Sommaire des tâches](README.md)

## Objectif

Recetter le refus, la perte d’accès et les réessais d’interaction.

## Périmètre et travail

- **EF-34.1** — **Confirmé.** Le sélecteur Classique montre une réaction en cours (« J’adore » survolée). Ni le survol ni le déplacement du focus ne confirment un choix.
- **EF-34.3** — **Proposition MVP.** Le membre applique, remplace ou retire sa réaction. Un nouvel essai après échec ne doit pas compter comme une seconde action réussie.
- **EF-34.4** — **Proposition MVP.** Un commentaire est distinct du brouillon saisi. Son auteur peut le retirer ; en cas de réponse déjà présente, décider entre conserver un repère neutre et masquer le fil avant de figer les règles.

## Dépendances et décisions

- [T-34.01 · Définir la vie d’une réaction de l’aperçu au retrait](./t-34-01-definir-la-vie-dune-reaction-de-lapercu-au-retrait.md)
- [T-34.02 · Définir envoi et retrait d’un commentaire et sort de ses réponses](./t-34-02-definir-envoi-et-retrait-dun-commentaire-et-sort-de-ses-reponses.md)
- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-22 · Brouillons et cycle de publication](../fonctionnalites/f-22-brouillons-et-cycle-publication.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-34.1** — Étant donné un post sans réaction du membre, quand celui-ci survole « J’adore » et ferme le sélecteur, alors son choix et le compteur restent inchangés.
- [x] **CA-34.2** — Étant donné une réaction appliquée, quand le membre la remplace, alors une seule réaction du membre est comptabilisée (proposition).
- [x] **CA-34.3** — Étant donné un envoi refusé, quand le membre revient au champ, alors le texte non confirmé est distinct des commentaires effectivement envoyés (proposition).
- [x] **CA-34.4** — Étant donné un post devenu inaccessible, quand le membre confirme une réaction depuis un écran ancien, alors l’action ne s’applique pas (proposition).
- [x] **CA-34.5** — Étant donné un commentaire retiré, quand un membre ouvre son ancien lien, alors le texte retiré n’est pas montré (proposition).

**Périmètre de la preuve.** Les scénarios Amis et cycle de publication couvrent l’aperçu sans écriture, le remplacement d’une seule réaction, le refus après perte d’accès, la saisie non publiée et l’ancien lien d’un commentaire retiré.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
