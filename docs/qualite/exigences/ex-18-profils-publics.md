# EX-18 · Profils publics et profils d’autres membres

[Sommaire](README.md) · [SPEC-18](../../specs/spec-18-profils-publics.md) · [Cas de test](../cas-de-test/ct-18-profils-publics.md)

## Exigences fonctionnelles

Le registre conserve les identifiants EF existants. La spécification et, le cas échéant, l’arbitrage cité dans celle-ci restent les références.

| ID | Statut repris de la source | Exigence | Cas reliés |
| --- | --- | --- | --- |
| EF-18.1 | Confirmé | Le profil personnel validé présente une couverture, un avatar, les accès « Modifier » et « Paramètres », et les sections « Publications », « Médias », « À propos ». | [CT-18.1](../cas-de-test/ct-18-profils-publics.md#ct-18-1) |
| EF-18.2 | Proposition MVP | Ouvrir le profil d’un autre membre présente son identité affichée et les seules sections accessibles au lecteur. Les commandes de modification du propriétaire n’y figurent pas. | [CT-18.2](../cas-de-test/ct-18-profils-publics.md#ct-18-2), [CT-18.5](../cas-de-test/ct-18-profils-publics.md#ct-18-5) |
| EF-18.3 | Proposition MVP | Les actions de relation reflètent l’état réel : ajouter, demande en attente ou relation existante, selon les permissions. « Envoyer un message » n’est proposé que lorsque la règle d’accès à la messagerie l’autorise. | [CT-18.3](../cas-de-test/ct-18-profils-publics.md#ct-18-3) |
| EF-18.4 | Proposition MVP | Les onglets « Publications » et « Médias » n’affichent aucun extrait, miniature ni total d’éléments inaccessibles. Un état vide reste compréhensible sans révéler de contenu masqué. | [CT-18.4](../cas-de-test/ct-18-profils-publics.md#ct-18-4) |
| EF-18.5 | Confirmé | Hors connexion, le mini-profil n’affiche que le nom affiché, le pseudo et l’avatar ; la bio et les autres informations restent réservées aux membres autorisés. Les posts explicitement publics restent lisibles. Entre deux comptes connectés soumis à un blocage, profil et posts sont masqués. | [CT-18.6](../cas-de-test/ct-18-profils-publics.md#ct-18-6) |

## À préciser ou vérifier

Les questions ouvertes ne sont pas des exigences de livraison. [Voir les points à valider dans la spécification](../../specs/spec-18-profils-publics.md#points-à-valider).
