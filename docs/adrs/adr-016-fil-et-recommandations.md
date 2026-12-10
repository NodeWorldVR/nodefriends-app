# ADR-016 · Fil chronologique, mise en avant et IA locale

- **Statut :** Validé ; améliorations après le lancement
- **Date :** 2026-12-07

## Contexte

Le lancement doit fournir un fil utile sans dépendre d’un historique. La mise en avant peut évoluer avec les goûts ; elle ne doit pas éliminer les autres publications.

## Décision

Au lancement, le Fil d’actualité montre les posts du membre, de ses amis, des comptes dont l’abonnement est accepté et des groupes rejoints, du plus récent au plus ancien et selon les droits. Classique, Galerie et Shorts partagent ces sources, chacun filtrant selon les formats qui lui sont destinés. La lecture possible d’un post Public n’implique pas son insertion hors réseau. Un abonnement accepté ne crée pas d’amitié et ne donne aucun droit de lire un post réservé aux amis. Voir [SPEC-35](../specs/spec-35-composition-du-fil.md).

Quand les données seront suffisantes, mettre en avant des contenus selon les publications déjà regardées et les centres d’intérêt. Cette mise en avant ne masque ni ne retire les autres contenus éligibles. Si l’utilisateur choisit l’IA dans Paramètres et si le navigateur est compatible, l’API Prompt affine l’ordre **dans les trois modes**. Sans IA, le fil continue, sans aucun repli cloud. Pas de réglage ni de téléchargement de modèle IA au lancement chronologique. Afficher « Intelligence artificielle » uniquement quand l’affinage local de la mise en avant est prêt dans Classique, Galerie et Shorts.

## Diagramme

```mermaid
flowchart LR
  S["Posts propres, amis, abonnements acceptés, groupes rejoints"] --> D["Droits et format de la vue"]
  D --> C["Ordre chronologique · sans réglage IA"]
  D --> R["Mise en avant si assez de données"]
  R --> E{"Affinage local prêt dans les trois modes"}
  E -->|Pas encore| N["Ordre sans IA"]
  E -->|Oui| P["Réglage IA visible"]
  P --> I{"IA activée et compatible"}
  I -->|Oui| L["Affinage local"]
  I -->|Non| N
  L --> V["Classique, Galerie, Shorts"]
  N --> V
```

## Alternatives étudiées

Découverte publique hors réseau dans le fil initial, un mode IA séparé et la suppression de contenus selon les préférences ne sont pas retenus.

## Conséquences et validation

Pour les trois vues, vérifier que les contenus restent soumis aux droits ; comparer à jeu constant la couverture des contenus avant/après mise en avant. Désactiver l’IA et utiliser un navigateur non compatible : aucune utilisation d’IA distante, et les publications restent accessibles. Recetter le lancement sans réglage ni téléchargement IA, puis vérifier que le réglage n’est exposé qu’une fois l’affinage local prêt dans les trois modes.

## Points ouverts

Seuil et qualité des données, signaux précis, durée de conservation, pondérations, et règles de classement. Pas de modèle ni de seuil décidé ici.

## Références

- [ADR-008 · IA locale](adr-008-ia-locale-prompt-api.md)
- [SPEC-35 · Composition du fil](../specs/spec-35-composition-du-fil.md)
- [SPEC-41 · IA locale](../specs/spec-41-ia-locale-cycle-et-garde-fous.md)
