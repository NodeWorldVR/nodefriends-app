# T-00.05 — Faire valider A-05 : Quel périmètre média pour le premier lancement

- **Type :** Décision
- **État :** Validée le 7 décembre 2026
- **Source :** [Registre des arbitrages](../produit/arbitrages.md) · [ADR existants](../adrs/README.md)

## Question

Quel périmètre média pour le premier lancement ?

## Périmètre validé

Les quatre formats de médias sont au MVP : **photos, musique, vidéos classiques et Shorts**. Le lecteur Shorts reste vertical.

| Média | Formats admis | Limites au MVP |
| --- | --- | --- |
| Photo | JPEG, PNG, WebP | Jusqu’à 10 photos par publication ; 10 Mo par photo |
| Musique | MP3, M4A | 10 min et 50 Mo par fichier |
| Vidéo classique | MP4 | 5 min et 250 Mo par fichier |
| Short | MP4 | 90 s et 150 Mo par fichier ; format vertical 9:16 |

## Suite et périmètre non décidé

Codecs, transcodage, combinaisons de médias et traitement des fichiers incompatibles restent ouverts.

## Vérification de clôture

- [x] Choix de Nicolas et périmètre documentés.
- [x] Points non validés explicitement distingués.

## Recette à préparer (pas exécutée)

- [ ] Tester chaque format admis, puis un format non admis par famille ; accepter exactement les plafonds et refuser leur dépassement. Vérifier 10 photos par publication puis 11, le poids par photo, les plafonds de poids et de durée séparément, et le ratio 9:16 des Shorts.

[ADR-020](../adrs/adr-020-medias-du-mvp.md)

## Fonctionnalités concernées

- [F-23 · Médias et accessibilité](../fonctionnalites/f-23-medias-et-accessibilite.md)
- [F-36 · Shorts : lecture, éligibilité et retour](../fonctionnalites/f-36-shorts-lecture-et-publication.md)
