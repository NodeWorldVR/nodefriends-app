# CT-30 · Modération et recours

[Sommaire](README.md) · [Exigences](../exigences/ex-30-moderation-et-recours.md) · [Critères de la spec](../../specs/spec-30-moderation-et-recours.md#critères-dacceptation)

**État : non exécuté.** Les propositions, conditions de staging et cas après MVP ne sont pas des feux verts implicites pour la livraison.

## CT-30-1

- **Références :** CA-30.1 · EF-30.1.
- **Portée :** Confirmé.
- **Préconditions :** Préparer un cas où une personne membre ordinaire est connectée.
- **Action :** Exécuter : elle ouvre ou recherche un dossier interne.
- **Attendu :** elle n’obtient ni l’existence du dossier ni son contenu.
- **Résultat réel :** non exécuté.

## CT-30-2

- **Références :** CA-30.2 · EF-30.1.
- **Portée :** Confirmé.
- **Préconditions :** Préparer un cas où un modérateur agit sur un groupe sans mandat global.
- **Action :** Exécuter : il cherche un autre dossier hors groupe.
- **Attendu :** aucune donnée hors périmètre n’est exposée.
- **Résultat réel :** non exécuté.

## CT-30-3

- **Références :** CA-30.3 · EF-30.2.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer un cas où un dossier est clos sans action.
- **Action :** Exécuter : un lecteur autorisé consulte la publication.
- **Attendu :** son accès ne change pas à cause de cette clôture.
- **Résultat réel :** non exécuté.

## CT-30-4

- **Références :** CA-30.4 · EF-30.3.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer un cas où une mesure vise un post précis.
- **Action :** Exécuter : elle est confirmée.
- **Attendu :** les autres posts et le compte ne sont pas modifiés par extension implicite.
- **Résultat réel :** non exécuté.

## CT-30-5

- **Références :** CA-30.5 · EF-30.4.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer un cas où un membre reçoit une information communicable sur la mesure.
- **Action :** Exécuter : il consulte le motif.
- **Attendu :** l’identité du déclarant et les notes internes ne sont pas affichées.
- **Résultat réel :** non exécuté.

## CT-30-6

- **Références :** CA-30.6 · EF-30.5.
- **Portée :** Confirmé.
- **Préconditions :** Préparer un cas où un post réservé aux amis a été retiré puis rétabli après recours.
- **Action :** Exécuter : un non-ami tente de l’ouvrir.
- **Attendu :** l’accès reste refusé.
- **Résultat réel :** non exécuté.

## CT-30-7

- **Références :** CA-30.7 · EF-30.1.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : un responsable de groupe et un cas hors de son groupe.
- **Action :** Exécuter : il tente de retirer le contenu ou de suspendre l’accès d’un compte.
- **Attendu :** son rôle ne le permet pas ; seule l’équipe NodeFriends peut suspendre l’accès à NodeFriends.
- **Résultat réel :** non exécuté.

## CT-30-8

- **Références :** CA-30.8 · EF-30.5.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : une mesure notifiée contestable.
- **Action :** Exécuter : le membre ouvre le recours.
- **Attendu :** il peut contester sans voir l’identité de la personne qui a signalé.
- **Résultat réel :** non exécuté.

## CT-30-H1 · Droits de modération selon le périmètre et confidentialité du recours

- **Références :** ADR-018 · CA-30.7 · CA-30.8 · CA-38.1.
- **Portée :** Confirmé pour les pouvoirs et le recours.
- **Préconditions :** Deux groupes indépendants, responsable d’un seul groupe, membre visé, déclarant et équipe plateforme.

### Actions

Sur des objets fictifs, le responsable traite un cas de son groupe, puis tente un cas hors groupe et une suspension. L’équipe traite le cas grave. Le membre visé ouvre le recours.

### Attendu

Aucune décision hors mandat du responsable ; seule l’équipe suspend l’accès NodeFriends. Le recours ne révèle ni la personne qui a signalé ni des notes internes.

**Résultat réel :** non exécuté.
