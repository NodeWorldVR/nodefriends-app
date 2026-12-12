# EX-22 · Brouillons et cycle de publication

[Sommaire](README.md) · [SPEC-22](../../specs/spec-22-brouillons-et-cycle-publication.md) · [Cas de test](../cas-de-test/ct-22-brouillons-et-cycle-publication.md)

## Exigences fonctionnelles

Le registre conserve les identifiants EF existants. La spécification et, le cas échéant, l’arbitrage cité dans celle-ci restent les références.

| ID | Statut repris de la source | Exigence | Cas reliés |
| --- | --- | --- | --- |
| EF-22.1 | Confirmé | Le formulaire permet de rédiger un texte, d’ajouter des médias facultatifs, de choisir une audience et d’utiliser distinctement Publier ou Enregistrer le brouillon. | [CT-22.1](../cas-de-test/ct-22-brouillons-et-cycle-publication.md#ct-22-1) |
| EF-22.2 | Vérifié localement | Un brouillon conserve le texte, l’audience et l’ordre des médias. Seul l’auteur peut le reprendre depuis Actions → Mes brouillons, sur les appareils du même compte, jusqu’à publication ou suppression. Il n’apparaît jamais sur les surfaces publiques. | [CT-22.2](../cas-de-test/ct-22-brouillons-et-cycle-publication.md#ct-22-2), [CT-22.3](../cas-de-test/ct-22-brouillons-et-cycle-publication.md#ct-22-3) |
| EF-22.3 | Vérifié localement | Une publication réussie ouvre son détail et retire le brouillon du parcours de reprise. Après une confirmation perdue, « Réessayer sans doublon » ouvre le post existant ou publie une seule fois ; aucun renvoi automatique. | [CT-22.4](../cas-de-test/ct-22-brouillons-et-cycle-publication.md#ct-22-4) |
| EF-22.4 | Vérifié localement | Si l’envoi échoue ou si un média sélectionné n’est pas prêt, conserver la saisie et permettre de corriger ou de réessayer. | [CT-22.5](../cas-de-test/ct-22-brouillons-et-cycle-publication.md#ct-22-5) |
| EF-22.5 | Après MVP / proposition | Évaluer planification et historique d’édition séparément ; aucune date de publication future n’est promise. | Pas de lien CA établi ; voir le registre des écarts et les cas du domaine |

## À préciser ou vérifier

Les questions ouvertes ne sont pas des exigences de livraison. [Voir les points à valider dans la spécification](../../specs/spec-22-brouillons-et-cycle-publication.md#points-à-valider).
