# ADR-020 · Photos, musique, vidéos et Shorts au MVP

- **Statut :** Validé pour le MVP
- **Date :** 2026-12-07

## Contexte

Médias est la rubrique commune des publications. Le produit distingue la vidéo classique du Short vertical en plein écran.

## Décision

Les **photos, la musique, les vidéos classiques et les Shorts** sont dans le périmètre du MVP. Les Shorts gardent le défilement vertical et un seul contenu au premier plan. Les fichiers restent dans le stockage compatible S3 prévu par l’ADR-014, avec les droits de la publication correspondante.

Limites inclusives, toutes applicables au média concerné :

| Média | Formats admis | Limites au MVP |
| --- | --- | --- |
| Photo | JPEG, PNG, WebP | Jusqu’à 10 photos par publication ; 10 Mo par photo |
| Musique | MP3, M4A | 10 min et 50 Mo par fichier |
| Vidéo classique | MP4 | 5 min et 250 Mo par fichier |
| Short | MP4 | 90 s et 150 Mo par fichier ; format vertical 9:16 |

Le 2026-12-09, Nicolas a confirmé que **photos, musique et vidéos classiques peuvent être combinées** dans une publication. Un Short reste distinct. Les médias ajoutés rejoignent une bibliothèque personnelle dont seul le propriétaire connecté peut consulter la liste et les fichiers. L’accès à un média par une publication ne donne jamais accès à la bibliothèque privée.

Pour une photo, conserver l’original intact, réservé au propriétaire. Réencoder une copie affichable correctement orientée, sans EXIF/GPS, et servir uniquement cette copie dans la publication. Le classement chronologique ou en dossiers de la bibliothèque avec l’IA locale est une piste pour plus tard ; aucune analyse distante ni activation au MVP.

Le 9 décembre 2026, Nicolas a retenu **MP3 pour le conteneur MP3, AAC pour M4A, H.264 pour MP4 et AAC pour ses éventuelles pistes audio**, sans transcodage serveur. L’import privé vérifie le conteneur, les pistes, la durée et les dimensions d’affichage avec `ffprobe`, puis stocke exactement les octets reçus. La lecture privée audio/vidéo peut demander une plage d’octets, après contrôle du propriétaire.

Une publication classique contient au plus **10 photos, une piste audio et une vidéo classique**, dans l’ordre choisi. Un Short est le seul média de sa publication. Pour l’audio et la vidéo, conserver l’original privé et servir une copie nettoyée des métadonnées descriptives du fichier par remuxage : pas de réencodage, conservation des pistes et de l’orientation nécessaire au lecteur. L’API NodeFriends contrôle l’audience et l’attachement avant toute réponse, y compris partielle.

## Application à l’interface

Afficher les limites avant sélection et les erreurs par fichier. Prévoir un tri par commandes accessibles en complément du glissement, avec annonce de la position. Une reprise ne doit pas dupliquer les médias.

[Maquette de travail](../maquettes/parcours.html#creer)

## Diagramme

```mermaid
flowchart LR
  P["Composer une publication"] --> M["Médias au MVP"]
  M --> LIB["Bibliothèque du propriétaire uniquement"]
  M --> PH["JPEG, PNG, WebP · 10 photos max · 10 Mo chacune"]
  M --> MU["MP3, M4A · 10 min · 50 Mo"]
  M --> VI["MP4 · 5 min · 250 Mo"]
  M --> SH["MP4 vertical 9:16 · 90 s · 150 Mo"]
  PH --> O["Ordre modifiable sans glissement"]
```

## Alternatives étudiées

Reporter la musique, les vidéos et les Shorts après le MVP a été écarté. La variante plus souple retenue autorise notamment jusqu’à 10 photos et des vidéos classiques jusqu’à 5 min.

## Conséquences et validation

Préparer au moins un scénario par famille média et vérifier le rendu, la navigation et la portée des droits. Tester chaque format admis, puis un format non admis par famille ; accepter exactement les plafonds et refuser leur dépassement. Vérifier 10 photos par publication puis 11, le poids par photo, les plafonds de poids et de durée séparément, et le ratio 9:16 des Shorts.

## Points ouverts

Traitement des fichiers incompatibles au-delà du refus de validation, sous-titres, rendu de Galerie et sort des médias lors du retrait d’une publication.

## Références

- [ADR-014 · Stockage](adr-014-stockage-des-medias.md)
- [SPEC-23 · Médias](../specs/spec-23-medias-et-accessibilite.md)
- [SPEC-36 · Shorts](../specs/spec-36-shorts-lecture-et-publication.md)
