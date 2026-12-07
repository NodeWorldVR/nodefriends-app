# ADR-016 · Fil chronologique, mise en avant et IA locale

- **Statut :** Validé ; améliorations après le lancement
- **Date :** 2026-12-07

## Contexte

Le lancement doit fournir un fil utile sans dépendre d’un historique. La mise en avant peut évoluer avec les goûts ; elle ne doit pas éliminer les autres publications.

## Décision

Au lancement, le Fil d’actualité montre les posts du membre, de ses amis et des groupes rejoints, du plus récent au plus ancien et selon les droits. Classique, Galerie et Shorts partagent ces sources, chacun filtrant selon les formats qui lui sont destinés. La lecture possible d’un post Public n’implique pas son insertion hors réseau.

Quand les données seront suffisantes, mettre en avant des contenus selon les publications déjà regardées et les centres d’intérêt. Cette mise en avant ne masque ni ne retire les autres contenus éligibles. Si l’utilisateur choisit l’IA dans Paramètres et si le navigateur est compatible, l’API Prompt affine l’ordre **dans les trois modes**. Sans IA, le fil continue, sans aucun repli cloud. Pas d’IA nécessaire au lancement chronologique.

## Diagramme

```mermaid
flowchart LR
  S["Posts propres, amis, groupes rejoints"] --> D["Droits et format de la vue"]
  D --> C["Ordre chronologique au lancement"]
  D --> R["Mise en avant si assez de données"]
  R --> I{"IA activée et compatible"}
  I -->|Oui| L["Affinage local"]
  I -->|Non| N["Ordre sans IA"]
  L --> V["Classique, Galerie, Shorts"]
  N --> V
```

## Alternatives étudiées

Découverte publique hors réseau dans le fil initial, un mode IA séparé et la suppression de contenus selon les préférences ne sont pas retenus.

## Conséquences et validation

Pour les trois vues, vérifier que les contenus restent soumis aux droits ; comparer à jeu constant la couverture des contenus avant/après mise en avant. Désactiver l’IA et utiliser un navigateur non compatible : aucune utilisation d’IA distante, et les publications restent accessibles. Recetter séparément le démarrage sans données et la mise en avant avec données suffisantes.

## Points ouverts

Seuil et qualité des données, signaux précis, durée de conservation, pondérations, règles de classement et lot d’affichage du réglage IA. Pas de modèle ni de seuil décidé ici.

## Références

- [ADR-008 · IA locale](adr-008-ia-locale-prompt-api.md)
- [SPEC-35 · Composition du fil](../specs/spec-35-composition-du-fil.md)
- [SPEC-41 · IA locale](../specs/spec-41-ia-locale-cycle-et-garde-fous.md)
