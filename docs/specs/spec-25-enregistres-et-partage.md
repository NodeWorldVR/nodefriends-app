# SPEC-25 — Enregistrés et partage

## Objectif
Retrouver un post ou le transmettre sans modifier sa visibilité ni divulguer un contenu devenu inaccessible.

## Acteurs et préconditions
Lecteur connecté disposant de l’accès au post ; destinataire du lien, éventuellement non connecté ; auteur ayant fixé une audience.

## Exigences fonctionnelles
- **EF-25.1 — Confirmé.** Le détail de publication présente **Partager** et une action de marque-page ; **Enregistrés** existe dans la navigation PC.
- **EF-25.2 — Confirmé pour les posts personnels.** Enregistrer et retirer un post de sa liste personnelle ; montrer le changement sur la commande. Cette action ne republie pas le contenu.
- **EF-25.3 — Confirmé pour les posts personnels.** L’action **Partager** permet de copier le lien vers le détail, sans modifier l’audience. L’ouverture du lien est soumise aux droits actuels du destinataire.
- **EF-25.4 — Confirmé pour les posts personnels.** Si un post n’est plus accessible, ne pas afficher son contenu dans **Enregistrés**, ni en aperçu d’un lien. Préserver les autres enregistrements.
- **EF-25.5 — Confirmé pour les posts personnels.** Liste privée unique au MVP, collections non incluses. Repartage dans Classique tel quel ou avec texte, sans extension des droits du post d’origine. Pour les posts de groupe, partage par lien et enregistrement privé permis aux lecteurs autorisés ; pas de repartage dans le fil personnel.

## Parcours principaux
1. Ouvrir un post autorisé et sélectionner le marque-page.
2. Sur ordinateur, ouvrir **Enregistrés** puis sélectionner l’élément ou retirer son marque-page.
3. Depuis le post, ouvrir **Partager**, copier le lien selon le parcours proposé, puis vérifier que le destinataire dispose de l’accès.

## États et cas limites
| État | Déclencheur | Résultat observable proposé |
| --- | --- | --- |
| Non enregistré | Enregistrer | Une seule entrée personnelle |
| Enregistré | Retirer | L’entrée disparaît de la liste de cette personne |
| Impression d’échec | Activation répétée | Une entrée au maximum ; état final cohérent |
| Post supprimé ou hors audience | Liste ou ouverture du lien | Pas de texte, visuel ni commentaire exposé |
| Copie impossible | Tentative de partage | Message d’échec ; possibilité de sélectionner le lien si prévu |

## Critères d’acceptation
- **CA-25.1 (EF-25.1/EF-25.2)** Étant donné un lecteur autorisé, quand il enregistre puis ouvre **Enregistrés**, alors une entrée mène au post.
- **CA-25.2 (EF-25.2)** Étant donné deux lecteurs ayant enregistré le même post, quand l’un le retire, alors la liste de l’autre ne change pas.
- **CA-25.3 (EF-25.3)** Étant donné un lien copié pour un post destiné aux amis, quand un ami autorisé l’ouvre, alors il voit le même post, sans changement d’audience.
- **CA-25.4 (EF-25.3/EF-25.4)** Étant donné ce même lien, quand une personne exclue l’ouvre, alors aucun contenu du post ne lui est révélé.
- **CA-25.5 (EF-25.4)** Étant donné un post devenu inaccessible, quand on consulte ses enregistrés, alors il ne divulgue plus d’information et les autres éléments restent consultables.

## Points à valider

- Aperçus externes. Le lien et Enregistrés ne donnent aucun accès en plus. La lecture anonyme d’un post explicitement Public est confirmée, distinctement de ses aperçus et interactions.


## Références
Maquettes validées « Détail d’une publication » et navigation PC ; [cycle de publication](spec-22-brouillons-et-cycle-publication.md) ; [recherche](spec-24-recherche-et-decouverte.md).
- [ADR-015 — Publication et visibilité](../adrs/adr-015-publication-et-visibilite.md)