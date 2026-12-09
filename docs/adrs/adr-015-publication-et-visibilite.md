# ADR-015 · Lecture publique et audience par défaut

- **Statut :** Validé pour le MVP
- **Date :** 2026-12-07

## Contexte

Il faut distinguer l’audience d’un post, la visibilité du profil et les droits d’action. Un lien partagé ne doit pas rendre un média privé accessible.

## Décision

Les nouvelles publications ont **Amis** comme audience par défaut ; l’auteur peut sélectionner **Public** avant publication. Tout le monde, y compris sans compte, peut lire un post Public, hors contraintes de visibilité d’un groupe privé. Hors connexion, le mini-profil affiche uniquement le nom affiché, le pseudo et l’avatar. La couverture, la bio, la ville, les centres d’intérêt et l’ancienneté sont réservés au titulaire et aux amis confirmés. L’audience de chaque publication est vérifiée indépendamment, notamment pour un groupe. La lecture anonyme d’un post Public ne peut pas appliquer une relation de blocage entre comptes.

Le 2026-12-09, Nicolas a validé le libellé provisoire **« Membre NodeFriends »** hors connexion sur les vraies publications. Le libellé hors connexion reste le même ; il pointe vers le mini-profil lorsque l’identité publique existe. La copie minimale côté NodeFriends est autorisée : elle ne contient que le pseudo et l’URL publique d’avatar, associés à l’UUID. Le nom d’affichage local est lu séparément. La copie se met à jour lors d’une connexion réussie, à l’ouverture de son profil personnel ou à la publication d’un post explicitement public, à partir de son identité vérifiée. Aucune modification ni lecture anonyme de l’API NodeWorld n’est requise.

## Diagramme

```mermaid
flowchart LR
  P["Publication"] --> A{"Audience choisie"}
  A -->|Public| G["Lecture possible sans compte"]
  A -->|Amis par défaut| F["Contrôle des droits de lecture"]
  G --> M["Mini-profil : nom affiché, pseudo, avatar"]
  W["Identité NodeWorld vérifiée"] --> S["Copie du pseudo et de l’URL publique"]
  S --> M
  F --> B["Blocage vérifié pour un lecteur connecté"]
```

## Alternatives étudiées

Réserver « Public » aux membres, ne proposer aucun post public au lancement, utiliser Public par défaut ou cacher entièrement le profil hors connexion n’ont pas été retenus.

## Conséquences et validation

Recetter le même post depuis un lien direct sans compte, avec un non-ami connecté et avec un ami. Comparer avec un post réglé sur Amis et vérifier le détail, les aperçus et les médias. Répéter après modification de l’audience si ce parcours est retenu. Pour les règles de blocage entre comptes, voir ADR-017. L’accès en lecture ne vaut pas autorisation d’écrire, de réagir ni d’indexer le post.

## Points ouverts

Indexation, aperçus externes, actions de relation sur le profil tiers, options d’audience supplémentaires, modification après publication et portée de lecture des groupes ouverts.

## Références

- [SPEC-20 · Droits et audiences](../specs/spec-20-droits-et-audiences.md)
- [SPEC-18 · Profils](../specs/spec-18-profils-publics.md)
