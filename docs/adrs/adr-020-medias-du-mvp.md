# ADR-020 · Photos, musique, vidéos et Shorts au MVP

- **Statut :** Périmètre validé ; formats techniques et plafonds à préciser
- **Date :** 2026-12-07

## Contexte

Médias est la rubrique commune des publications. Le produit distingue la vidéo classique du Short vertical en plein écran.

## Décision

Les **photos, la musique, les vidéos classiques et les Shorts** sont dans le périmètre du MVP. Les Shorts gardent le défilement vertical et un seul contenu au premier plan. Les fichiers restent dans le stockage compatible S3 prévu par l’ADR-014, avec les droits de la publication correspondante.

## Diagramme

```mermaid
flowchart LR
  P["Composer une publication"] --> M["Médias au MVP"]
  M --> PH["Photos et carrousels"]
  M --> MU["Musique"]
  M --> VI["Vidéo classique"]
  M --> SH["Short vertical"]
```

## Alternatives étudiées

Reporter la musique, les vidéos et les Shorts après le MVP a été écarté. Les chiffres et formats proposés pendant l’arbitrage ne sont pas validés.

## Conséquences et validation

Préparer au moins un scénario par famille média et vérifier le rendu, la navigation et la portée des droits. Ajouter des scénarios de rejet quand les limites auront été décidées ; aucun plafond n’est implémentable en tant que règle validée à partir de cet ADR.

## Points ouverts

Poids, durées, nombre maximal de médias, formats/encodages admis, ratio exact et rendu des vidéos qui ne correspondent pas au format Short, traitement et sous-titres.

## Références

- [ADR-014 · Stockage](adr-014-stockage-des-medias.md)
- [SPEC-23 · Médias](../specs/spec-23-medias-et-accessibilite.md)
- [SPEC-36 · Shorts](../specs/spec-36-shorts-lecture-et-publication.md)
