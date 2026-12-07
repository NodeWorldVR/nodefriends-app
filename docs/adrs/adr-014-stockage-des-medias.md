# ADR-014 · Stockage objet compatible S3 pour les médias

- **Statut :** Validé ; fournisseur non choisi
- **Date :** 2026-12-07

## Contexte

NodeFriends doit prendre en charge les photos, la musique et les vidéos. Un média soumis à une audience ne doit pas devenir public simplement parce que son adresse est connue.

## Décision

Stocker les fichiers dans un stockage objet compatible S3, sans fournisseur imposé, et les métadonnées dans PostgreSQL. Vérifier l’autorisation d’accès selon l’audience sur les surfaces qui livrent le média, y compris les liens directs et les aperçus. Aucune stratégie particulière de diffusion n’est arrêtée ici.

## Diagramme

```mermaid
flowchart LR
  V["Membre"] --> N["NodeFriends"]
  N --> A["Contrôle des droits"]
  A --> P["Métadonnées PostgreSQL"]
  A --> S["Fichiers en stockage compatible S3"]
```

## Alternatives étudiées

Un volume disque pour le MVP a été envisagé et non retenu. Aucun fournisseur particulier n’a été sélectionné.

## Conséquences et validation

Lors de la recette, vérifier le dépôt et la lecture d’un média autorisé, puis l’impossibilité de le lire depuis un compte hors audience. Recommencer après retrait du droit, par le détail et par le lien direct. S’appuyer sur des médias et comptes de test.

## Points ouverts

Fournisseur ou auto-hébergement, configuration d’accès, traitement des médias, formats, limites, transcodage et diffusion.

## Références

- [Médias et accessibilité](../specs/spec-23-medias-et-accessibilite.md)
- [Droits et audiences](../specs/spec-20-droits-et-audiences.md)
