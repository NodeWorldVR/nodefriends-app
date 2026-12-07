# EX-29 · Signalements

[Sommaire](README.md) · [SPEC-29](../../specs/spec-29-signalements.md) · [Cas de test](../cas-de-test/ct-29-signalements.md)

## Exigences fonctionnelles

Le registre conserve les identifiants EF existants. La spécification et, le cas échéant, l’arbitrage cité dans celle-ci restent les références.

| ID | Statut repris de la source | Exigence | Cas reliés |
| --- | --- | --- | --- |
| EF-29.1 | Proposition MVP | Réunir au minimum les signalements de publication, commentaire et compte. Le choix des autres cibles (groupe, conversation, message privé) est un arbitrage ; ne pas afficher de commande qui ne conduit pas à un traitement prévu. | [CT-29.1](../cas-de-test/ct-29-signalements.md#ct-29-1) |
| EF-29.2 | Proposition MVP | Avant l’envoi, afficher le type d’objet visé et demander un motif. Si un commentaire est proposé, indiquer à quoi il sert. L’abandon avant envoi ne crée pas de dossier. | [CT-29.2](../cas-de-test/ct-29-signalements.md#ct-29-2), [CT-29.3](../cas-de-test/ct-29-signalements.md#ct-29-3) |
| EF-29.3 | Proposition MVP | Après un envoi reconnu, afficher un accusé compréhensible ; la répétition de la même action ou le réessai après une réponse incertaine ne doit pas faire croire à plusieurs dossiers correspondant à une seule soumission. | [CT-29.4](../cas-de-test/ct-29-signalements.md#ct-29-4) |
| EF-29.4 | Proposition MVP | Ne pas révéler l’identité du déclarant à la personne signalée dans l’interface standard. Le signalement seul ne masque pas publiquement la cible ni n’informe ses autres lecteurs. | [CT-29.5](../cas-de-test/ct-29-signalements.md#ct-29-5) |
| EF-29.5 | Après MVP / proposition | Proposer au déclarant un suivi ou une notification de mise à jour dont le contenu ne révèle pas la situation privée ou les sanctions précises concernant d’autres comptes. | Pas de lien CA établi ; voir le registre des écarts et les cas du domaine |
| EF-29.6 | Confirmé | Les dossiers relèvent d’une modération humaine. Le responsable retire des contenus dans son groupe ; l’équipe NodeFriends traite le hors-groupe et le grave. Le recours ne révèle pas le signalant. | Pas de lien CA établi ; voir le registre des écarts et les cas du domaine |

## À préciser ou vérifier

Les questions ouvertes ne sont pas des exigences de livraison. [Voir les points à valider dans la spécification](../../specs/spec-29-signalements.md#points-à-valider).
