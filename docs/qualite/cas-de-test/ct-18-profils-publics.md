# CT-18 · Profils publics et profils d’autres membres

[Sommaire](README.md) · [Exigences](../exigences/ex-18-profils-publics.md) · [Critères de la spec](../../specs/spec-18-profils-publics.md#critères-dacceptation)

**État : non exécuté.** Les propositions, conditions de staging et cas après MVP ne sont pas des feux verts implicites pour la livraison.

## CT-18-1

- **Références :** CA-18.1 · EF-18.1.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : son propre profil.
- **Action :** Exécuter : le membre ouvre la page.
- **Attendu :** il voit « Modifier », « Paramètres » et les trois sections validées.
- **Résultat réel :** non exécuté.

## CT-18-2

- **Références :** CA-18.2 · EF-18.2.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : le profil accessible d’un autre membre.
- **Action :** Exécuter : le lecteur l’ouvre.
- **Attendu :** il voit l’identité affichée et ne voit pas de bouton de modification du profil.
- **Résultat réel :** non exécuté.

## CT-18-3

- **Références :** CA-18.3 · EF-18.3.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : une demande d’ami déjà envoyée.
- **Action :** Exécuter : le demandeur rouvre le profil de l’autre membre.
- **Attendu :** l’état de demande en cours remplace le bouton d’ajout initial.
- **Résultat réel :** non exécuté.

## CT-18-4

- **Références :** CA-18.4 · EF-18.4.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : un média hors audience.
- **Action :** Exécuter : le lecteur consulte « Médias ».
- **Attendu :** aucune miniature, aucun extrait et aucun compteur issu de cet élément ne s’affiche.
- **Résultat réel :** non exécuté.

## CT-18-5

- **Références :** CA-18.5 · EF-18.2.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : un profil devenu inaccessible.
- **Action :** Exécuter : le lecteur ouvre son lien.
- **Attendu :** il n’obtient aucun champ du profil et dispose d’une issue.
- **Résultat réel :** non exécuté.

## CT-18-6

- **Références :** CA-18.6 · EF-18.5.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : la page de profil d’un membre avec bio et contenus Amis et Public.
- **Action :** Exécuter : un visiteur non connecté l’ouvre.
- **Attendu :** seules l’identité minimale et les publications explicitement publiques peuvent lui être présentées.
- **Résultat réel :** non exécuté.

**Recette locale T-18.01 :** `tests/e2e-db/own-profile.spec.ts` vérifie le lien depuis un post public, la projection nom/pseudo/avatar seule, l’absence d’actions du titulaire chez un tiers, le blocage entre membres connectés et le refus hors connexion après fermeture. Vérification avec un NodeWorld simulé.

**Recette locale T-18.02 :** `tests/e2e-db/own-profile.spec.ts` exerce visite sans compte, membre non ami, demande en attente, ami confirmé puis retrait d’amitié. Elle vérifie la lecture directe de la copie de couverture, les droits du lecteur dans deux groupes différents et la disparition des détails après retrait. Le droit de lire un post de groupe accessible n’est pas perdu avec l’amitié.

**Recette locale T-18.03 :** `tests/e2e-db/own-profile.spec.ts` couvre Ajouter, demande en cours, refus, acceptation, raccourci Message sans lecture d’historique avant le clic, nom actualisé sans changement d’URL, ainsi que l’absence de champs sur une fiche absente, bloquée ou fermée. NodeWorld et Messenger sont simulés.
