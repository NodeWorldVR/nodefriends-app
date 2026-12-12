# CT-13 · Paramètres : Notifications

[Sommaire](README.md) · [Exigences](../exigences/ex-13-parametres-notifications.md) · [Critères de la spec](../../specs/spec-13-parametres-notifications.md#critères-dacceptation)

**État : recette locale avec PostgreSQL et services simulés.** Voir le [scénario Playwright des notifications](../../../tests/e2e-db/notifications.spec.ts).

## CT-13-1

- **Variante d’interface** — Si ce canal est livré après le MVP, refuser la permission navigateur puis changer une alerte interne au clavier. Simuler un échec et vérifier le retour à la valeur précédente. [Détail](../../specs/spec-13-parametres-notifications.md#interface-et-vérification)

- **Références :** CA-13.1 · EF-13.2.
- **Portée :** après MVP, seulement si le canal navigateur est approuvé.
- **Préconditions :** navigateur de test sans permission initiale.
- **Action :** si le canal est livré, refuser la permission ou ignorer la demande.
- **Attendu :** l’alerte navigateur n’est pas présentée comme active sans permission.
- **Résultat réel :** hors lancement, non exécuté.

## CT-13-2

- **Références :** CA-13.2 · EF-13.1, EF-13.2.
- **Portée :** MVP.
- **Préconditions :** deux comptes de test.
- **Action :** ouvrir Paramètres → Notifications, désactiver Groupes pour le premier compte, recharger, vérifier les autres catégories et le deuxième compte.
- **Attendu :** six catégories internes, pas de récapitulatif e-mail ni de canal navigateur. La préférence enregistrée ne modifie ni les autres catégories ni l’autre compte.
- **Résultat réel :** vérifié localement.
