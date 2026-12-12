# CT-29 · Signalements

[Sommaire](README.md) · [Exigences](../exigences/ex-29-signalements.md) · [Critères de la spec](../../specs/spec-29-signalements.md#critères-dacceptation)

**État : non exécuté.** Les propositions, conditions de staging et cas après MVP ne sont pas des feux verts implicites pour la livraison.

## CT-29-1

- **Références :** CA-29.1 · EF-29.1.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer un cas où un membre consulte une publication signalable.
- **Action :** Exécuter : il ouvre le formulaire depuis ce post.
- **Attendu :** la cible indiquée est le post et non le compte.
- **Résultat réel :** non exécuté.

## CT-29-2

- **Références :** CA-29.2 · EF-29.2.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer un cas où un formulaire est ouvert sans motif.
- **Action :** Exécuter : le membre essaie de l’envoyer.
- **Attendu :** il obtient une aide et aucun dossier confirmé.
- **Résultat réel :** non exécuté.

## CT-29-3

- **Variante d’interface** — Vérifier les deux points de vue et l’orientation des cas graves vers l’équipe NodeFriends, même dans un groupe. [Détail](../../specs/spec-29-signalements.md#interface-et-vérification)

- **Références :** CA-29.3 · EF-29.2.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer un cas où un motif a été renseigné.
- **Action :** Exécuter : le membre annule avant envoi.
- **Attendu :** aucun accusé de réception n’apparaît.
- **Résultat réel :** non exécuté.

## CT-29-4

- **Références :** CA-29.4 · EF-29.3.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : que la soumission a été reconnue puis retentée.
- **Action :** Exécuter : le même acte est rejoué.
- **Attendu :** l’interface ne présente pas deux signalements distincts comme s’ils avaient été voulus.
- **Résultat réel :** non exécuté.

## CT-29-5

- **Références :** CA-29.5 · EF-29.4.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer un cas où un dossier vient d’être reçu sans décision.
- **Action :** Exécuter : la personne signalée consulte le contenu.
- **Attendu :** elle n’apprend pas qui l’a signalée et l’état visible ne change pas par le seul signalement.
- **Résultat réel :** non exécuté.
