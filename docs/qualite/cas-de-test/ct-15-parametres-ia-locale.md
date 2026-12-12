# CT-15 · Paramètres : Intelligence artificielle locale

[Sommaire](README.md) · [Exigences](../exigences/ex-15-parametres-ia-locale.md) · [Critères de la spec](../../specs/spec-15-parametres-ia-locale.md#critères-dacceptation)

**État : non exécuté.** Les propositions, conditions de staging et cas après MVP ne sont pas des feux verts implicites pour la livraison.

## CT-15-1

- **Variante d’interface** — Au lancement, vérifier l’absence de la rubrique dans les quatre écrans de réglages. Après livraison, interrompre la préparation et continuer sans IA ni transfert distant. [Détail](../../specs/spec-15-parametres-ia-locale.md#interface-et-vérification)

- **Références :** CA-15.1 · EF-15.2, EF-15.3.
- **Portée :** Référence de maquette / parcours.
- **Préconditions :** Lot avec affinage prêt dans les trois modes ; profils compatible et non compatible réels ou états simulés explicitement distingués.
- **Action :** Ouvrir la rubrique IA dans chaque profil et contrôler l’état d’origine de l’accordéon et du bouton.
- **Attendu :** En compatible, l’accordéon démarre fermé ; en indisponible, il démarre ouvert et le bouton n’est pas actionnable.
- **Résultat réel :** non exécuté.

## CT-15-2

- **Références :** CA-15.2 · EF-15.1, EF-15.2, EF-15.3.
- **Portée :** Référence de maquette / parcours.
- **Préconditions :** Lot IA disponible ; navigateur compatible, modèle absent ; second profil non compatible.
- **Action :** Ouvrir la rubrique sans agir, observer le réseau et les états, puis forcer une indisponibilité contrôlée.
- **Attendu :** Aucun badge de compatibilité, aucun fallback IA distant, aucun téléchargement sans action du membre.
- **Résultat réel :** non exécuté.

## CT-15-3

- **Références :** CA-15.3 · EF-15.5.
- **Portée :** Confirmé.
- **Préconditions :** Version de lancement puis version offrant l’affinage dans les trois modes ; même compte dans chacune.
- **Action :** Ouvrir Paramètres dans les deux versions et comparer la présence de la rubrique et du bouton de téléchargement.
- **Attendu :** Au lancement, « Intelligence artificielle » n’apparaît pas dans Paramètres et aucun téléchargement de modèle n’est proposé. Le réglage n’apparaît que lorsque l’affinage local est prêt dans les trois modes.
- **Résultat réel :** non exécuté.
