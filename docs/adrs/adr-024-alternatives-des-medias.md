# ADR-024 · Alternatives des médias et sous-titres WebVTT

- **Statut :** Validé pour le MVP
- **Date :** 2026-12-09

## Contexte

Les médias publiés doivent pouvoir être accompagnés d’une alternative accessible sans modifier les fichiers originaux de la bibliothèque privée.

## Décision

L’auteur peut saisir un texte alternatif par photo et une transcription pour la piste audio, ou importer jusqu’à cinq fichiers WebVTT pour une vidéo classique ou un Short, avec une seule piste par langue. Tout est facultatif : le compositeur rappelle les alternatives manquantes avant publication, sans interdire de publier. Il n’y a pas de génération automatique.

Les alternatives appartiennent au brouillon ou à la copie publiée du média, pas à l’original. Elles suivent l’identité du média lors d’une réorganisation ; une piste n’est pas transférée vers un autre fichier. Les lecteurs affichent le texte alternatif et permettent d’ouvrir la transcription ; le navigateur propose l’activation ou le choix de langue des sous-titres. Les URLs de pistes passent par NodeFriends et vérifient l’accès à la publication et à ce média. Les octets de l’original restent privés.

Le MVP importe les repères temporels et le texte des fichiers UTF-8 ; il ne conserve pas les styles, régions ou paramètres de placement. L’import limite les fichiers à 128 Kio par piste. Les alternatives écrites par l’auteur sont incluses dans son export JSON, sans URL de stockage ni changement des originaux.

## Diagramme

```mermaid
flowchart LR
  A["Média privé en bibliothèque"] --> B["Sélection dans le compositeur"]
  B --> C["Texte alternatif, transcription ou pistes WebVTT"]
  C --> D["Validation et brouillon ou publication"]
  D --> F{"Lecteur autorisé à voir le média ?"}
  F -->|"Oui"| G["Texte ou piste du média publié"]
  F -->|"Non"| H["Aucun texte ou octet servi"]
```

## Conséquences

- L’édition d’un texte ou d’une piste n’a pas à recopier le fichier média existant.
- Le retrait, une restriction d’audience ou le masquage d’un média révoque automatiquement la lecture de ses pistes, y compris via URL directe.
- Le test local vérifie deux pistes réellement chargées successivement par les deux lecteurs dans Chromium, pas le menu natif de tous les navigateurs ni une déclaration de conformité globale.

## Références

- [SPEC-23 · Médias et accessibilité](../specs/spec-23-medias-et-accessibilite.md)
- [E2E-27 · Alternatives des médias](../qualite/e2e/e2e-27.md)
- [W3C · Format WebVTT](https://www.w3.org/TR/webvtt/)
