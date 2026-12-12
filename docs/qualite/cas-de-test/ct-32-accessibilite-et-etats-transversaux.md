# CT-32 · Accessibilité et états transversaux

[Sommaire](README.md) · [Exigences](../exigences/ex-32-accessibilite-et-etats-transversaux.md) · [Critères de la spec](../../specs/spec-32-accessibilite-et-etats-transversaux.md#critères-dacceptation)

**État : recette locale partielle.** Les propositions, conditions de staging et cas après MVP ne sont pas des feux verts implicites pour la livraison.

## CT-32-1

- **Variante d’interface** — Contrôler au clavier et au lecteur d’écran les noms, l’ordre, la restitution du focus et les annonces. Distinguer chargement, absence de résultat, panne et perte de droit. Tester sur fonds très clairs et sombres. [Détail](../../specs/spec-32-accessibilite-et-etats-transversaux.md#interface-et-vérification)

- **Références :** CA-32.1 · EF-32.2.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : que le clavier est le seul moyen de navigation.
- **Action :** Exécuter : le membre ouvre les onglets du fil.
- **Attendu :** il sait lequel est sélectionné et peut passer à un autre.
- **Résultat réel :** réussi en Chromium local sur [E2E-18](../e2e/e2e-18.md) ; pas de lecteur d’écran ou d’appareil réel vérifié.

## CT-32-2

- **Références :** CA-32.2 · EF-32.3.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer un cas où une publication contient trois images réordonnables.
- **Action :** Exécuter : le membre ne peut pas glisser l’image du milieu.
- **Attendu :** il peut la placer au premier rang avec une commande équivalente.
- **Résultat réel :** réussi en Chromium local sur [E2E-18](../e2e/e2e-18.md) ; pas de lecteur d’écran ou d’appareil réel vérifié.

## CT-32-3

- **Références :** CA-32.3 · EF-32.3.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : que Shorts occupe l’écran.
- **Action :** Exécuter : le membre cherche à revenir au fil.
- **Attendu :** il dispose d’une commande de sortie atteignable sans geste seul.
- **Résultat réel :** réussi en Chromium local sur [E2E-18](../e2e/e2e-18.md) ; pas de lecteur d’écran ou d’appareil réel vérifié.

## CT-32-4

- **Références :** CA-32.4 · EF-32.4.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : que le chargement échoue.
- **Action :** Exécuter : la page finit de charger.
- **Attendu :** une erreur est annoncée, pas un état « Aucun contenu ».
- **Résultat réel :** non exécuté.

## CT-32-5

- **Références :** CA-32.5 · EF-32.5.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer un cas où une rédaction a échoué de façon récupérable.
- **Action :** Exécuter : le membre réessaie sans quitter l’écran.
- **Attendu :** il retrouve le texte et les choix qu’il venait de saisir.
- **Résultat réel :** [E2E-26](../e2e/e2e-26.md) réussie avec une nouvelle session simulée ; connexion réelle non exercée.

## CT-32-6

- **Références :** CA-32.6 · EF-32.6.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : que la taille du texte est augmentée dans Apparence.
- **Action :** Exécuter : un membre ouvre le compositeur mobile.
- **Attendu :** « Publier » et « Enregistrer le brouillon » restent identifiables et utilisables.
- **Résultat réel :** non exécuté.
