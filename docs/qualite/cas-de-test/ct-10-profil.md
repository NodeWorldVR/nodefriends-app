# CT-10 · Profil personnel

[Sommaire](README.md) · [Exigences](../exigences/ex-10-profil.md) · [Critères de la spec](../../specs/spec-10-profil.md#critères-dacceptation)

**État : non exécuté.** Les propositions, conditions de staging et cas après MVP ne sont pas des feux verts implicites pour la livraison.

## CT-10-1

- **Références :** CA-10.1 · EF-10.2.
- **Portée :** Référence de maquette / parcours.
- **Préconditions :** Profil de test avec publications et plusieurs types de médias partagés, dont un non photo.
- **Action :** Ouvrir Publications, Médias et À propos. Relever le contenu et les formats visibles dans chaque rubrique.
- **Attendu :** Le contenu affiché correspond à la rubrique choisie ; « Médias » n’est pas limité aux photos.
- **Résultat réel :** non exécuté.

## CT-10-2

- **Variante d’interface** — Depuis un post Public, vérifier hors connexion que seuls les trois champs autorisés accompagnent le post et que la publication reste lisible. [Détail](../../specs/spec-10-profil.md#interface-et-vérification)

- **Références :** CA-10.2 · EF-10.1.
- **Portée :** Référence de maquette / parcours.
- **Préconditions :** Profil avec champs publics et champs protégés, auteur et lecteur sans droit.
- **Action :** Ouvrir le même profil dans les deux sessions et comparer ce qui est visible de chaque côté.
- **Attendu :** Les contenus masqués par les réglages de visibilité ne sont pas exposés à un tiers.
- **Résultat réel :** non exécuté.

**Recette locale de T-10.01 :** `tests/e2e-db/own-profile.spec.ts` vérifie la provenance de l’âge du compte, le rendu des champs locaux et du pseudo commun, et l’absence d’accès à la couverture du titulaire pour un tiers ou un visiteur. Une indisponibilité de la fiche détaillée NodeWorld (attente VR simulée) n’empêche pas d’ouvrir son profil et n’invente pas de date. T-10.02 (onglets) et les droits des profils tiers ne sont pas couverts par ce scénario.

**Recette locale de T-10.02 :** sélectionner les trois rubriques au clavier ; vérifier texte seul, groupe ouvert, groupe privé, photo, audio et vidéo publiés ; retirer l’adhésion au groupe privé puis vérifier la disparition du média et le refus du lien direct. Les brouillons, originaux non publiés et éléments modérés ne sont pas projetés depuis le profil. Test `tests/e2e-db/own-profile.spec.ts`, étape T-10.02.

**Recette locale de T-10.03 :** `tests/e2e-db/own-profile.spec.ts` contrôle les champs éditables, le refus d’un fichier invalide et d’un original appartenant à un tiers, l’intégrité des octets de l’original, l’absence de métadonnées dans la copie et le retrait de la couverture sans détruire l’original. `tests/e2e-db/account-export.spec.ts` vérifie les champs du profil dans le ZIP, sans clés de stockage.
