# CT-16 · Inscription et accès

[Sommaire](README.md) · [Exigences](../exigences/ex-16-inscription-et-acces.md) · [Critères de la spec](../../specs/spec-16-inscription-et-acces.md#critères-dacceptation)

**État : non exécuté.** Les propositions, conditions de staging et cas après MVP ne sont pas des feux verts implicites pour la livraison.

## CT-16-1

- **Références :** CA-16.1 · EF-16.1.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : l’accueil validé.
- **Action :** Exécuter : le visiteur choisit « Créer un compte » ou « Connexion ».
- **Attendu :** il rejoint le parcours du compte commun ; NodeFriends ne lui demande pas de créer un mot de passe séparé.
- **Résultat réel :** non exécuté.

## CT-16-2

- **Références :** CA-16.2 · EF-16.2.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : un lien réservé ouvert sans session.
- **Action :** Exécuter : la personne ouvre le lien.
- **Attendu :** elle est invitée à se connecter et ne voit ni le texte ni le média réservé.
- **Résultat réel :** non exécuté.

## CT-16-3

- **Références :** CA-16.3 · EF-16.2.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : une connexion réussie après ouverture d’un lien.
- **Action :** Exécuter : la destination est autorisée.
- **Attendu :** la personne la retrouve ; si elle ne l’est plus, une issue vers le fil est proposée.
- **Résultat réel :** non exécuté.

## CT-16-4

- **Références :** CA-16.4 · EF-16.3.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : deux échecs d’accès de même catégorie pour un compte inconnu et un compte connu.
- **Action :** Exécuter : le résultat est affiché.
- **Attendu :** le message ne permet pas de les distinguer et propose de réessayer.
- **Résultat réel :** non exécuté.

## CT-16-5

- **Références :** CA-16.5 · EF-16.4.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : les deux services ouverts.
- **Action :** Exécuter : le membre se déconnecte dans NodeFriends puis actualise une page réservée.
- **Attendu :** la session NodeWorld VR reste ouverte et aucun contenu privé NodeFriends ne s’affiche sans nouvelle connexion.
- **Résultat réel :** non exécuté.

## CT-16-6

- **Références :** CA-16.6 · EF-16.5.
- **Portée :** Confirmé, à vérifier en staging.
- **Préconditions :** Deux comptes de test distincts, e-mail/mot de passe et Discord sans mot de passe NodeWorld ; profils navigateur propres, déjà connectés à NodeWorld VR à la fin de la préparation.
- **Action :** Dans chaque profil, ouvrir NodeFriends dans le même navigateur et contrôler si des identifiants sont redemandés.
- **Attendu :** Même identité, sans ressaisie ; consigner un résultat séparé par parcours.
- **Résultat réel :** non exécuté.

## CT-16-7

- **Références :** CA-16.7 · EF-16.6.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : deux comptes NodeWorld VR en attente du jeu, dont un seul a reçu une invitation NodeFriends.
- **Action :** Exécuter : chacun tente d’entrer en bêta.
- **Attendu :** seul l’invité peut accéder à NodeFriends ; les deux restent en attente du jeu VR.
- **Résultat réel :** non exécuté.

## CT-16-A1 · Preuves SSO distinctes par mode d’accès

- **Références :** ADR-010 · EF-16.5 · CA-16.6.
- **Portée :** MVP · recette réelle à faire ; staging reporté.
- **Préconditions :** Un profil navigateur neuf par variante ; un compte e-mail/mot de passe et un compte Discord sans mot de passe NodeWorld.

### Actions

Pour chaque variante, se connecter via NodeWorld VR, ouvrir NodeFriends dans le même profil, lancer sa connexion, vérifier l’identité résultante et toute demande de ressaisie.

### Attendu

Même identité dans les deux services sans ressaisie ; preuve et verdict conservés par variante. Un succès sur Discord ne valide pas le parcours e-mail, et inversement.

**Résultat réel :** non exécuté.
