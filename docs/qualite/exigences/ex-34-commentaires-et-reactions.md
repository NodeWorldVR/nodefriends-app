# EX-34 · Vies des commentaires et des réactions

[Sommaire](README.md) · [SPEC-34](../../specs/spec-34-commentaires-et-reactions.md) · [Cas de test](../cas-de-test/ct-34-commentaires-et-reactions.md)

## Exigences fonctionnelles

Le registre conserve les identifiants EF existants. La spécification et, le cas échéant, l’arbitrage cité dans celle-ci restent les références.

| ID | Statut repris de la source | Exigence | Cas reliés |
| --- | --- | --- | --- |
| EF-34.1 | Confirmé | Le sélecteur Classique montre une réaction en cours (« J’adore » survolée). Ni le survol ni le déplacement du focus ne confirment un choix. | [CT-34.1](../cas-de-test/ct-34-commentaires-et-reactions.md#ct-34-1) |
| EF-34.2 | Confirmé | La page de détail montre un champ de commentaire et des actions « J’aime » et « Répondre » sous les commentaires. | Pas de lien CA établi ; voir le registre des écarts et les cas du domaine |
| EF-34.3 | Proposition MVP | Le membre applique, remplace ou retire sa réaction. Un nouvel essai après échec ne doit pas compter comme une seconde action réussie. | [CT-34.2](../cas-de-test/ct-34-commentaires-et-reactions.md#ct-34-2) |
| EF-34.4 | Proposition MVP | Un commentaire est distinct du brouillon saisi. Son auteur peut le retirer ; en cas de réponse déjà présente, décider entre conserver un repère neutre et masquer le fil avant de figer les règles. | [CT-34.3](../cas-de-test/ct-34-commentaires-et-reactions.md#ct-34-3) |
| EF-34.5 | Après MVP / proposition | Mentions avec accès conditionné, fils imbriqués au-delà du premier niveau et historique de modification visible. Ni la profondeur ni la palette finale ne sont validées. | Pas de lien CA établi ; voir le registre des écarts et les cas du domaine |

## À préciser ou vérifier

Les questions ouvertes ne sont pas des exigences de livraison. [Voir les points à valider dans la spécification](../../specs/spec-34-commentaires-et-reactions.md#points-à-valider).
