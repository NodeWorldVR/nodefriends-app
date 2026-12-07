# CT-41 · IA locale : disponibilité, choix et indisponibilité

[Sommaire](README.md) · [Exigences](../exigences/ex-41-ia-locale-cycle-et-garde-fous.md) · [Critères de la spec](../../specs/spec-41-ia-locale-cycle-et-garde-fous.md#critères-dacceptation)

**État : non exécuté.** Les propositions, conditions de staging et cas après MVP ne sont pas des feux verts implicites pour la livraison.

## CT-41-1

- **Références :** CA-41.1 · EF-41.2.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : un appareil non compatible.
- **Action :** Exécuter : la page s’ouvre.
- **Attendu :** le téléchargement est indisponible et l’accordéon ouvert par défaut.
- **Résultat réel :** non exécuté.

## CT-41-2

- **Références :** CA-41.2 · EF-41.2.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : un appareil compatible.
- **Action :** Exécuter : la page s’ouvre.
- **Attendu :** l’accordéon est fermé et la page n’affiche pas de badge.
- **Résultat réel :** non exécuté.

## CT-41-3

- **Références :** CA-41.3 · EF-41.3.
- **Portée :** Proposition MVP.
- **Préconditions :** Voir le contexte du domaine dans la spécification.
- **Action :** un téléchargement n’a pas été déclenché par le membre.
- **Attendu :** l’ouverture de la page ne lance rien (proposition).
- **Résultat réel :** non exécuté.

## CT-41-4

- **Références :** CA-41.4 · EF-41.1.
- **Portée :** Confirmé.
- **Préconditions :** Voir le contexte du domaine dans la spécification.
- **Action :** le local échoue.
- **Attendu :** aucun service IA distant n’est offert en remplacement et le membre peut utiliser le fil.
- **Résultat réel :** non exécuté.

## CT-41-5

- **Références :** CA-41.5 · EF-41.3.
- **Portée :** Proposition MVP.
- **Préconditions :** Préparer : un modèle en préparation.
- **Action :** Exécuter : le téléchargement atteint sa fin mais que le modèle n’est pas prêt.
- **Attendu :** l’interface ne prétend pas qu’il est déjà utilisable (proposition).
- **Résultat réel :** non exécuté.

## CT-41-6

- **Références :** CA-41.6 · EF-41.4.
- **Portée :** Confirmé.
- **Préconditions :** Préparer : un lot où l’opt-in et la recommandation sont disponibles.
- **Action :** Exécuter : un membre active l’affinage local sur un navigateur compatible.
- **Attendu :** chacun des trois modes conserve ses contenus éligibles ; en désactivant le réglage, le fil reste utilisable sans affinage local.
- **Résultat réel :** non exécuté.

## CT-41-7

- **Références :** CA-41.7 · EF-41.4.
- **Portée :** Confirmé.
- **Préconditions :** Version de lancement et lot où l’affinage est prêt dans les trois modes, testés sur navigateur éligible.
- **Action :** Pour chaque version, ouvrir les Paramètres, vérifier la rubrique et l’existence d’une action de téléchargement.
- **Attendu :** Au lancement, « Intelligence artificielle » n’apparaît pas dans Paramètres et aucun téléchargement de modèle n’est proposé. Le réglage n’apparaît que lorsque l’affinage local est prêt dans les trois modes.
- **Résultat réel :** non exécuté.

## CT-41-I1 · Visibilité du réglage par lot, indépendamment de l’appareil

- **Références :** ADR-008 · ADR-016 · CA-15.3 · CA-41.7.
- **Portée :** Confirmé · lancement puis après le MVP.
- **Préconditions :** Deux environnements ou versions : lancement chronologique, lot où l’affinage est prêt dans les trois modes. Un profil compatible et un non compatible.

### Actions

Dans chaque version et profil, ouvrir Paramètres et les trois modes. Dans le lot IA, vérifier aussi le téléchargement volontaire et l’absence de repli distant en cas d’échec.

### Attendu

Au lancement aucune rubrique, aucun téléchargement. Dans le lot IA les deux états de compatibilité sont présentés ; sans opt-in ou en cas d’échec, aucun affinage local et aucun repli distant.

**Résultat réel :** non exécuté.
