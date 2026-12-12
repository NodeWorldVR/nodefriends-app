# CT-01 · Accueil public

[Sommaire](README.md) · [Exigences](../exigences/ex-01-accueil-public.md) · [Critères de la spec](../../specs/spec-01-accueil-public.md#critères-dacceptation)

**État : non exécuté.** Les propositions, conditions de staging et cas après MVP ne sont pas des feux verts implicites pour la livraison.

## CT-01-1

- **Variante d’interface** — Sur mobile et PC, reconnaître la condition avant activation. Distinguer invitation absente ou expirée et attente du jeu VR. Le compte existant invité entre sans se réinscrire. [Détail](../../specs/spec-01-accueil-public.md#interface-et-vérification)

- **Références :** CA-01.1 · EF-01.1.
- **Portée :** Référence de maquette / parcours.
- **Préconditions :** PC et mobile en navigation hors session.
- **Action :** Ouvrir l’accueil sur chaque format d’écran ; relever le bouton principal, l’accès GitHub et les autres actions d’en-tête ou de pied de page.
- **Attendu :** Sur PC et mobile, « Créer un compte » est le bouton principal et « Voir le code source » n’est pas affiché en bouton.
- **Résultat réel :** non exécuté.

## CT-01-2

- **Références :** CA-01.2 · EF-01.2, EF-01.3.
- **Portée :** Référence de maquette / parcours.
- **Préconditions :** Deux sessions vierges, service de compte commun accessible en test.
- **Action :** Ouvrir l’accueil ; suivre d’abord Créer un compte, puis Connexion dans une session indépendante. Comparer les destinations.
- **Attendu :** Les entrées « Créer un compte » et « Connexion » mènent au parcours du compte commun, pas à une création de compte NodeFriends distinct.
- **Résultat réel :** non exécuté.
