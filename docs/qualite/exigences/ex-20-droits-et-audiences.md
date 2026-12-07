# EX-20 · Droits et audiences des contenus

[Sommaire](README.md) · [SPEC-20](../../specs/spec-20-droits-et-audiences.md) · [Cas de test](../cas-de-test/ct-20-droits-et-audiences.md)

## Exigences fonctionnelles

Le registre conserve les identifiants EF existants. La spécification et, le cas échéant, l’arbitrage cité dans celle-ci restent les références.

| ID | Statut repris de la source | Exigence | Cas reliés |
| --- | --- | --- | --- |
| EF-20.1 | Confirmé | Pour un nouveau post, le sélecteur présélectionne « Amis ». L’auteur peut modifier ce choix, dont sélectionner « Public », avant publication. Le détail indique l’audience choisie. | [CT-20.1](../cas-de-test/ct-20-droits-et-audiences.md#ct-20-1) |
| EF-20.2 | Confirmé | Une publication « Amis » est accessible à son auteur et aux amis autorisés, pas à une demande en attente. Un post explicitement « Public » est lisible sans compte par lien direct ; le lien ne change pas les droits du post. | [CT-20.2](../cas-de-test/ct-20-droits-et-audiences.md#ct-20-2), [CT-20.3](../cas-de-test/ct-20-droits-et-audiences.md#ct-20-3), [CT-20.7](../cas-de-test/ct-20-droits-et-audiences.md#ct-20-7) |
| EF-20.3 | Proposition MVP | Les médias joints, légendes, commentaires et réactions d’une publication non accessible ne sont pas présentés au lecteur concerné, y compris via un aperçu de lien. | [CT-20.4](../cas-de-test/ct-20-droits-et-audiences.md#ct-20-4) |
| EF-20.4 | Proposition MVP | Après retrait de l’amitié ou restriction d’audience, une nouvelle consultation applique le droit courant et ne confirme pas le succès d’une interaction devenue interdite. | [CT-20.5](../cas-de-test/ct-20-droits-et-audiences.md#ct-20-5), [CT-20.6](../cas-de-test/ct-20-droits-et-audiences.md#ct-20-6) |
| EF-20.5 | Confirmé | Entre deux comptes connectés soumis à un blocage, profils et posts sont masqués, y compris dans un groupe commun et pour un post Public. Hors connexion, la lecture d’un post Public ne peut pas appliquer une relation entre comptes. | [CT-20.8](../cas-de-test/ct-20-droits-et-audiences.md#ct-20-8) |

## À préciser ou vérifier

Les questions ouvertes ne sont pas des exigences de livraison. [Voir les points à valider dans la spécification](../../specs/spec-20-droits-et-audiences.md#points-à-valider).
