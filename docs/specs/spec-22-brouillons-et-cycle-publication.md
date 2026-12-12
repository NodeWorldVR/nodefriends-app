# SPEC-22 — Brouillons et cycle de publication

## Objectif
Permettre de préparer et de publier un post sans confondre enregistrement privé et publication visible.

## Acteurs et préconditions
Auteur connecté avec accès au formulaire de création ; lecteur soumis à l’audience choisie. Ces règles ne présument ni du mécanisme de connexion ni de comptes partagés avec NodeWorld VR.

## Exigences fonctionnelles
- **EF-22.1 — Confirmé.** Le formulaire permet de rédiger un texte, d’ajouter des médias facultatifs, de choisir une audience et d’utiliser distinctement **Publier** ou **Enregistrer le brouillon**.
- **EF-22.2 — Confirmé.** Un brouillon conserve le texte, l’audience et l’ordre des médias. Seul l’auteur peut le retrouver dans **Actions → Mes brouillons** et le reprendre ; il n’apparaît jamais dans le fil, la galerie ni le profil public. Un groupe n’apparaît que si l’auteur peut toujours y rédiger.
- **EF-22.3 — Confirmé.** Une publication réussie ouvre son détail et consomme le brouillon. Après une coupure sans confirmation, le bouton **Réessayer sans doublon** permet de poursuivre la même tentative : ouvrir le post s’il existe, ou publier une seule fois sinon. Aucun renvoi automatique. Deux nouvelles rédactions distinctes peuvent publier un même texte.
- **EF-22.4 — Recette locale.** Si l’envoi échoue ou si un média sélectionné n’est pas prêt, conserver la saisie et permettre de corriger ou de réessayer.
- **Conservation — Confirmé.** Aucun délai d’expiration. Le brouillon reste tant qu’il n’est pas publié ou supprimé par son auteur. Le bouton de suppression nécessite une confirmation et ne retire ni les fichiers de la bibliothèque ni les publications. La liste est paginée, sans plafond du nombre de brouillons enregistrés par compte au MVP.
- **EF-22.5 — Après MVP.** Évaluer planification et historique d’édition séparément ; aucune date de publication future n’est promise.

## Parcours principaux
1. Rédiger un texte ou ajouter un média ; vérifier audience et ordre.
2. Enregistrer pour reprendre plus tard, ou publier immédiatement.
3. En reprise, vérifier les éléments conservés et l’audience ; publier ou continuer l’édition.

## États et cas limites
| État | Déclencheur | Résultat observable proposé |
| --- | --- | --- |
| Saisie non enregistrée | Enregistrer | Confirmation, puis brouillon reprenable |
| Brouillon ouvert dans deux éditeurs | Enregistrer ou publier une ancienne version | Le nouveau brouillon est préservé ; la saisie reste dans l’onglet et la dernière version peut être ouverte à part |
| Brouillon | Publier, contenu valide | Traitement puis détail publié |
| Traitement | Échec | Saisie conservée ; distinguer un refus confirmé d’une réponse perdue |
| Non confirmé | Réessayer sans doublon | Même tentative, même publication si elle existe, aucun renvoi automatique |
| Publié | Activation répétée de Publier | Une seule publication consultable |
| Brouillon | Suppression confirmée par l’auteur | Retrait du brouillon uniquement, sans publication ni suppression de fichiers |
| Saisie vide | Publier | Aucun post ; indication de ce qui manque |

## Critères d’acceptation
- **CA-22.1 (EF-22.1)** Étant donné un texte sans média, quand l’auteur le publie avec une audience, alors le post est visible aux lecteurs autorisés.
- **CA-22.2 (EF-22.2)** Étant donné un brouillon avec trois médias, quand l’auteur le reprend sur un autre appareil du même compte, alors texte, audience et ordre sont conservés.
- **CA-22.3 (EF-22.2)** Étant donné un brouillon, quand un tiers explore fil, galerie et profil, alors il n’y figure pas.
- **CA-22.4 (EF-22.3)** Étant donné une publication en traitement, quand l’auteur répète l’action, alors un seul post et aucun brouillon résiduel sont visibles après succès.
- **CA-22.5 (EF-22.4)** Étant donné un échec d’envoi, quand l’auteur revient au formulaire, alors il retrouve le contenu et peut corriger ou réessayer.

## Points à valider
**Portée validée :** les brouillons enregistrés sont accessibles sur tous les appareils connectés au même compte. La saisie non enregistrée reste dans son onglet. Aucun enregistrement automatique ni fusion des rédactions. Le cycle après publication est traité séparément.

## Références
Maquettes validées « Créer une publication » et « Détail d’une publication » sur PC et mobile ; [médias](spec-23-medias-et-accessibilite.md) ; [partage](spec-25-enregistres-et-partage.md).
