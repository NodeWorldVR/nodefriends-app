# CT-34 · Vies des commentaires et des réactions

[Sommaire](README.md) · [Exigences](../exigences/ex-34-commentaires-et-reactions.md) · [Critères de la spec](../../specs/spec-34-commentaires-et-reactions.md#critères-dacceptation)

**État : recette locale partielle.** Les propositions, conditions de staging et cas après MVP ne sont pas des feux verts implicites pour la livraison.

## CT-34-1

- **Références :** CA-34.1 · EF-34.1.
- **Portée :** Statut à rapprocher de la spec et de l’ADR.
- **Préconditions :** Préparer : un post sans réaction du membre.
- **Action :** Exécuter : celui-ci survole « J’adore » et ferme le sélecteur.
- **Attendu :** son choix et le compteur restent inchangés.
- **Résultat réel :** conforme en local (Playwright/PostgreSQL).

## CT-34-2

- **Références :** CA-34.2 · EF-34.3.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : une réaction appliquée.
- **Action :** Exécuter : le membre la remplace.
- **Attendu :** une seule réaction du membre est comptabilisée (proposition).
- **Résultat réel :** conforme en local (Playwright/PostgreSQL).

## CT-34-3

- **Références :** CA-34.3 · EF-34.4.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : un envoi refusé.
- **Action :** Exécuter : le membre revient au champ.
- **Attendu :** le texte non confirmé est distinct des commentaires effectivement envoyés (proposition).
- **Résultat réel :** conforme en local (Playwright/PostgreSQL).

## CT-34-4

- **Références :** CA-34.4 · rapprochement EF non établi.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : un post devenu inaccessible.
- **Action :** Exécuter : le membre confirme une réaction depuis un écran ancien.
- **Attendu :** l’action ne s’applique pas (proposition).
- **Résultat réel :** conforme en local (Playwright/PostgreSQL).

## CT-34-5

- **Références :** CA-34.5 · rapprochement EF non établi.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : un commentaire retiré.
- **Action :** Exécuter : un membre ouvre le détail du post et le fil où figurait le commentaire.
- **Attendu :** le texte retiré n’est pas montré ; les réponses déjà publiées restent sous « Commentaire supprimé ».
- **Résultat réel :** conforme en local (Playwright/PostgreSQL).
