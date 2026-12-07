# CT-33 · Données personnelles et portabilité

[Sommaire](README.md) · [Exigences](../exigences/ex-33-donnees-et-portabilite.md) · [Critères de la spec](../../specs/spec-33-donnees-et-portabilite.md#critères-dacceptation)

**État : non exécuté.** Les propositions, conditions de staging et cas après MVP ne sont pas des feux verts implicites pour la livraison.

## CT-33-1

- **Références :** CA-33.1 · EF-33.1.
- **Portée :** Confirmé.
- **Préconditions :** Préparer un cas où un membre ouvre Compte.
- **Action :** Exécuter : il ne sélectionne aucun bouton.
- **Attendu :** aucun export ni suppression n’est déclenché.
- **Résultat réel :** non exécuté.

## CT-33-2

- **Références :** CA-33.2 · EF-33.2.
- **Portée :** Confirmé.
- **Préconditions :** Préparer un cas où une demande est reçue mais l’archive n’est pas disponible.
- **Action :** Exécuter : le membre vérifie son état.
- **Attendu :** il ne lit pas « téléchargement terminé » et aucun fichier non prêt n’est proposé.
- **Résultat réel :** non exécuté.

## CT-33-3

- **Références :** CA-33.3 · EF-33.3.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : que A est titulaire d’une archive disponible.
- **Action :** Exécuter : B tente d’utiliser son lien de récupération.
- **Attendu :** B n’obtient ni le fichier ni son contenu.
- **Résultat réel :** non exécuté.

## CT-33-4

- **Références :** CA-33.4 · EF-33.4.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : que l’écran de suppression est ouvert.
- **Action :** Exécuter : le membre choisit Annuler.
- **Attendu :** il retrouve le compte inchangé.
- **Résultat réel :** non exécuté.

## CT-33-5

- **Références :** CA-33.5 · EF-33.5.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : que la suppression du compte est confirmée comme réalisée.
- **Action :** Exécuter : l’ancien titulaire tente de rouvrir son espace.
- **Attendu :** le compte supprimé ne redevient pas accessible par simple navigation.
- **Résultat réel :** non exécuté.

## CT-33-6

- **Références :** CA-33.6 · EF-33.4.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : une fermeture NodeFriends confirmée.
- **Action :** Exécuter : le membre vérifie son compte NodeWorld VR et un fil Messenger déjà partagé.
- **Attendu :** la fermeture n’a pas changé ce compte ni supprimé le fil.
- **Résultat réel :** non exécuté.

## CT-33-7

- **Références :** CA-33.7 · EF-33.5.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : une fermeture confirmée depuis 29 jours.
- **Action :** Exécuter : le titulaire consulte la possibilité de revenir sur sa décision.
- **Attendu :** l’annulation est encore possible sans que le profil, les posts et les commentaires soient affichés pendant la fermeture.
- **Résultat réel :** non exécuté.

## CT-33-8

- **Références :** CA-33.8 · EF-33.5.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : une fermeture dont le délai de 30 jours est écoulé sans annulation.
- **Action :** Exécuter : le titulaire demande à revenir.
- **Attendu :** la fermeture est définitive ; aucune conclusion n’est tirée sur l’effacement physique.
- **Résultat réel :** non exécuté.

## CT-33-D1 · Frontière du délai de fermeture

- **Références :** A-09 · ADR-019 · CA-33.6 · CA-33.7 · CA-33.8.
- **Portée :** Validé (30 jours) ; calcul exact et rétention à cadrer.
- **Préconditions :** Deux comptes jetables fermés, même référence temporelle ; états indépendants préparés avant et après l’échéance.

### Actions

Vérifier annulation au jour 29, puis demande de retour quand les 30 jours sont écoulés. Pendant la fermeture, contrôler l’accès au profil, aux posts et aux commentaires et comparer l’état du compte commun et l’historique Messenger.

### Attendu

Avant l’échéance, annulation possible ; après le délai écoulé, fermeture définitive. Compte commun et historique préexistant restent inchangés. Tester l’instant exactement à l’échéance après validation de la règle de calcul.

**Résultat réel :** non exécuté.
