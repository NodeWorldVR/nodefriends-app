# CT-26 · Groupes, adhésion et rôles

[Sommaire](README.md) · [Exigences](../exigences/ex-26-groupes-adhesion-et-roles.md) · [Critères de la spec](../../specs/spec-26-groupes-adhesion-et-roles.md#critères-dacceptation)

**État : non exécuté.** Les propositions, conditions de staging et cas après MVP ne sont pas des feux verts implicites pour la livraison.

## CT-26-1

- **Références :** CA-26.1 · EF-26.1.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : l’écran **Groupes**.
- **Action :** Exécuter : on change d’onglet.
- **Attendu :** **Mes groupes** et **Découvrir** sont distincts.
- **Résultat réel :** non exécuté.

## CT-26-2

- **Références :** CA-26.2 · EF-26.2.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : une invitation valide.
- **Action :** Exécuter : son destinataire l’accepte deux fois.
- **Attendu :** l’adhésion ne figure qu’une fois et l’invitation n’est plus en attente.
- **Résultat réel :** non exécuté.

## CT-26-3

- **Références :** CA-26.3 · EF-26.2.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : une invitation retirée.
- **Action :** Exécuter : son ancien destinataire tente de l’accepter.
- **Attendu :** il reste non membre.
- **Résultat réel :** non exécuté.

## CT-26-4

- **Références :** CA-26.4 · EF-26.3.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : un groupe restreint découvrable.
- **Action :** Exécuter : un non-membre ouvre un lien vers une contribution réservée.
- **Attendu :** il ne voit pas son contenu.
- **Résultat réel :** non exécuté.

## CT-26-5

- **Références :** CA-26.5 · EF-26.4, EF-26.5.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : une adhésion terminée.
- **Action :** Exécuter : la personne actualise le groupe et sa liste.
- **Attendu :** les contributions réservées et l’entrée membre ne sont plus accessibles.
- **Résultat réel :** non exécuté.

## CT-26-6

- **Références :** CA-26.6 · EF-26.2.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : un non-membre autorisé à rejoindre un groupe ouvert.
- **Action :** Exécuter : il rejoint le groupe.
- **Attendu :** il est membre sans étape d’approbation.
- **Résultat réel :** non exécuté.

## CT-26-7

- **Références :** CA-26.7 · EF-26.2, EF-26.3, EF-26.4.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : un non-membre qui demande à intégrer un groupe privé.
- **Action :** Exécuter : le responsable approuve sa demande.
- **Attendu :** il devient membre et peut lire et publier dans le groupe.
- **Résultat réel :** non exécuté.

## CT-26-8

- **Références :** CA-26.8 · EF-26.5.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : un membre qui a publié dans son groupe puis le quitte.
- **Action :** Exécuter : un autre membre autorisé ouvre l’ancien post.
- **Attendu :** le seul départ de l’auteur ne l’a pas retiré.
- **Résultat réel :** non exécuté.
