# ADR-015 · Lecture publique et audience par défaut

- **Statut :** Validé pour le MVP
- **Date :** 2026-12-07

## Contexte

Il faut distinguer l’audience d’un post, la visibilité du profil et les droits d’action. Un lien partagé ne doit pas rendre un média privé accessible.

## Décision

Sans préférence explicite, les nouvelles publications personnelles proposent **Amis**. Le membre peut enregistrer **Amis** ou **Public** dans Confidentialité. Seul le compositeur d’un nouveau post personnel consulte cette préférence, enregistrée par UUID dans PostgreSQL NodeFriends ; elle ne change pas l’audience déjà définie d’un brouillon ou d’un post. Le serveur valide l’audience réellement soumise ; le groupe conserve sa visibilité propre. Tout le monde, y compris sans compte, peut lire un post Public, hors contraintes de visibilité d’un groupe privé. Hors connexion, le mini-profil affiche uniquement le nom affiché, le pseudo et l’avatar. La couverture, la bio, la ville, les centres d’intérêt et l’ancienneté sont réservés au titulaire et, par défaut, aux amis confirmés. La préférence privée NodeFriends « Moi uniquement » masque ces champs à tous les autres lecteurs. Le SSR et la route privée de couverture relisent cette préférence, sans réponse mise en cache ; toute impossibilité de la vérifier interdit l’accès aux détails. Ce réglage n’altère ni la relation NodeWorld ni les audiences des posts. L’audience de chaque publication est vérifiée indépendamment, notamment pour un groupe. La lecture anonyme d’un post Public ne peut pas appliquer une relation de blocage entre comptes.

Le 2026-12-09, Nicolas a validé le libellé provisoire **« Membre NodeFriends »** hors connexion sur les vraies publications. Le libellé hors connexion reste le même ; il pointe vers le mini-profil lorsque l’identité publique existe. La copie minimale côté NodeFriends est autorisée : elle ne contient que le pseudo et l’URL publique d’avatar, associés à l’UUID. Le nom d’affichage local est lu séparément. La copie se met à jour lors d’une connexion réussie, à l’ouverture de son profil personnel ou à la publication d’un post explicitement public, à partir de son identité vérifiée. Aucune modification ni lecture anonyme de l’API NodeWorld n’est requise.

L’édition d’un post personnel peut changer son audience, son texte ou ses médias. Les interactions ne sont pas remises à zéro. Un commentaire garde un plafond d’audience déterminé à sa publication ; pour une réponse, ce plafond ne dépasse pas celui du parent. L’accès effectif continue d’exiger la lecture du post et, pour un plafond Amis, une amitié en cours. Aucun instantané du graphe d’amitiés NodeWorld n’est conservé. En groupe, seule la visibilité du groupe s’applique.

Le retrait cache le post, ses chemins directs et ses aperçus ; une corbeille du titulaire autorise la restauration pendant 30 jours sans modifier son audience ni lever une mesure de modération. Les originaux ne sont pas retirés de la bibliothèque privée. L’échéance n’annonce pas de purge physique.

Pour la relance de publication, le navigateur conserve l’identifiant de la tentative dans le même onglet. La publication mémorise cet identifiant par auteur ; pour un brouillon, l’identifiant du brouillon est utilisé. Le premier succès enregistre le post et consomme le brouillon et le quota dans la même transaction. Une relance du même auteur et du même espace retourne le post déjà créé ; ses droits actuels sont toujours vérifiés à l’ouverture. Aucun renvoi automatique, aucune déduplication sur le texte. Une rédaction distincte conserve sa propre tentative.

## Application à l’interface

Présenter Amis comme audience initiale. Expliciter la lecture sans compte au choix Public. Le partage transmet un lien et conserve les droits du post. Recontrôler ces droits avant tout aperçu.

[Maquette de travail](../maquettes/parcours.html#confidentialite)

## Diagramme

```mermaid
flowchart LR
  P["Publication"] --> A{"Audience choisie"}
  A -->|Public| G["Lecture possible sans compte"]
  A -->|Audience soumise : Amis ou Public| F["Contrôle des droits de lecture"]
  G --> M["Mini-profil : nom affiché, pseudo, avatar"]
  W["Identité NodeWorld vérifiée"] --> S["Copie du pseudo et de l’URL publique"]
  S --> M
  F --> B["Blocage vérifié pour un lecteur connecté"]
  P --> C["Commentaire : plafond fixé à la création"]
  C --> I["Intersection du plafond et des droits actuels"]
  P --> R["Retrait confirmé : corbeille privée"]
  R -->|Restaurer sous 30 jours| P
  F -->|Accès perdu| X["Indisponible sans aperçu privé"]
```

## Alternatives étudiées

Réserver « Public » aux membres, ne proposer aucun post public au lancement, utiliser Public par défaut ou cacher entièrement le profil hors connexion n’ont pas été retenus.

## Conséquences et validation

Recetter le même post depuis un lien direct sans compte, avec un non-ami connecté et avec un ami. Comparer avec un post réglé sur Amis et vérifier le détail, les aperçus et les médias. Répéter après modification de l’audience si ce parcours est retenu. Pour les règles de blocage entre comptes, voir ADR-017. L’accès en lecture ne vaut pas autorisation d’écrire, de réagir ni d’indexer le post.

## Points ouverts

Indexation, aperçus externes, actions de relation sur le profil tiers, options d’audience supplémentaires et effacement physique d’un post après la fin de la corbeille.

## Références

- [SPEC-20 · Droits et audiences](../specs/spec-20-droits-et-audiences.md)
- [SPEC-18 · Profils](../specs/spec-18-profils-publics.md)
