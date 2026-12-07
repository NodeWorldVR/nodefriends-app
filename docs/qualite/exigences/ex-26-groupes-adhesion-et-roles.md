# EX-26 · Groupes, adhésion et rôles

[Sommaire](README.md) · [SPEC-26](../../specs/spec-26-groupes-adhesion-et-roles.md) · [Cas de test](../cas-de-test/ct-26-groupes-adhesion-et-roles.md)

## Exigences fonctionnelles

Le registre conserve les identifiants EF existants. La spécification et, le cas échéant, l’arbitrage cité dans celle-ci restent les références.

| ID | Statut repris de la source | Exigence | Cas reliés |
| --- | --- | --- | --- |
| EF-26.1 | Confirmé | Groupes propose Mes groupes, Découvrir, Rechercher un groupe, Ouvrir, la création et les invitations en attente. | [CT-26.1](../cas-de-test/ct-26-groupes-adhesion-et-roles.md#ct-26-1) |
| EF-26.2 | Confirmé | L’adhésion à un groupe ouvert est directe. Un groupe privé se rejoint sur demande approuvée ou invitation ; les responsables gèrent les admissions. | [CT-26.2](../cas-de-test/ct-26-groupes-adhesion-et-roles.md#ct-26-2), [CT-26.3](../cas-de-test/ct-26-groupes-adhesion-et-roles.md#ct-26-3), [CT-26.6](../cas-de-test/ct-26-groupes-adhesion-et-roles.md#ct-26-6), [CT-26.7](../cas-de-test/ct-26-groupes-adhesion-et-roles.md#ct-26-7) |
| EF-26.3 | Confirmé | Un groupe privé est découvrable mais ses publications ne sont lisibles que par ses membres, même si le lecteur dispose d’un lien direct. | [CT-26.4](../cas-de-test/ct-26-groupes-adhesion-et-roles.md#ct-26-4), [CT-26.7](../cas-de-test/ct-26-groupes-adhesion-et-roles.md#ct-26-7) |
| EF-26.4 | Confirmé | Seuls les membres publient dans un groupe, ouvert ou privé. Les responsables gèrent les admissions et la modération locale dans la portée de la SPEC-30. | [CT-26.5](../cas-de-test/ct-26-groupes-adhesion-et-roles.md#ct-26-5), [CT-26.7](../cas-de-test/ct-26-groupes-adhesion-et-roles.md#ct-26-7) |
| EF-26.5 | Confirmé | Quitter un groupe met fin à l’adhésion, sans effacer automatiquement les anciens posts. Dans un groupe privé, le membre parti perd l’accès aux publications réservées. | [CT-26.5](../cas-de-test/ct-26-groupes-adhesion-et-roles.md#ct-26-5), [CT-26.8](../cas-de-test/ct-26-groupes-adhesion-et-roles.md#ct-26-8) |
| EF-26.6 | Après MVP / proposition | Les rôles intermédiaires, la délégation et le transfert de propriété restent à cadrer séparément. | Pas de lien CA établi ; voir le registre des écarts et les cas du domaine |

## À préciser ou vérifier

Les questions ouvertes ne sont pas des exigences de livraison. [Voir les points à valider dans la spécification](../../specs/spec-26-groupes-adhesion-et-roles.md#points-à-valider).
