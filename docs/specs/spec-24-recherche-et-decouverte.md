# SPEC-24 — Recherche et découverte

## Objectif
Aider à retrouver amis, groupes ou publications sans exposer de contenus auxquels la personne n’a pas accès.

## Acteurs et préconditions
Personne connectée ; propriétaire ou auteur dont les réglages limitent la visibilité ; membre d’un groupe selon ses droits.

## Exigences fonctionnelles
- **EF-24.1 — Confirmé.** L’en-tête PC présente « Rechercher des amis, des groupes, des publications… » ; l’en-tête mobile prévoit un accès par la loupe.
- **EF-24.2 — Confirmé.** Les maquettes distinguent recherche de personnes, recherche dans ses amis, recherche de groupe et recherche de conversation.
- **EF-24.3 — Proposition MVP.** La recherche globale pour les membres connectés présente trois onglets : Membres, Groupes et Publications. Chaque résultat ouvre l’écran correspondant s’il reste accessible ; les recherches locales restent bornées à leur liste d’origine.
- **EF-24.4 — Proposition MVP.** Exclure les objets non accessibles et leurs extraits, y compris si un réglage change pendant la recherche. Ni les messages, ni les commentaires, ni les originaux de la bibliothèque ne figurent dans la recherche globale.
- **EF-24.5 — Proposition MVP.** Distinguer recherche vide, en cours, sans résultat et échec. Conserver la saisie lors d’une erreur récupérable.
- **EF-24.6 — Après MVP.** Suggestions, tendances et classement personnalisé restent des enrichissements à discuter, non des engagements.
- **EF-24.7** — **Confirmé.** La découvrabilité des groupes privés permet de montrer le groupe ; ses posts apparaissent dans la recherche uniquement aux membres autorisés à les lire. La lecture anonyme d’un post Public par lien n’implique aucune décision d’indexation.

- **EF-24.8 — Confirmé.** Saisie partielle insensible aux accents et à la casse sur les nom/pseudo de mini-profil, le nom du groupe et le texte du post. Tri alphabétique des membres et groupes ; posts du plus récent au plus ancien avec un court extrait autour du terme.

## Parcours principaux
1. Ouvrir la recherche depuis l’en-tête ; saisir puis soumettre sa requête.
2. Identifier le type d’un résultat et l’ouvrir.
3. Revenir aux résultats pour modifier la requête ; dans une rubrique, utiliser sa recherche locale pour limiter la portée.

## États et cas limites
| Situation | Résultat observable proposé |
| --- | --- |
| Requête vide ou effacée | Aucun ancien résultat présenté comme courant |
| Résultat retiré après affichage | Accès refusé sans détail privé ni extrait |
| Requête A suivie d’une requête B | Un résultat tardif de A ne remplace pas B |
| Aucun élément accessible | État « aucun résultat », sans révéler d’éléments masqués |

## Critères d’acceptation
- **CA-24.1 (EF-24.1/EF-24.3)** Étant donné un résultat accessible de chaque type, quand une recherche globale correspond, alors chaque type est identifiable dans les résultats.
- **CA-24.2 (EF-24.2/EF-24.3)** Étant donné une personne homonyme mais non amie, quand on cherche dans **Mes amis**, alors elle n’apparaît pas dans la liste.
- **CA-24.3 (EF-24.4)** Étant donné un post hors audience, quand la requête contient son texte exact, alors aucun titre, extrait ou compte ne trahit son existence.
- **CA-24.4 (EF-24.4)** Étant donné un résultat dont l’accès vient d’être retiré, quand on l’ouvre, alors son contenu n’est pas affiché.
- **CA-24.5 (EF-24.5)** Étant donné un échec, quand la recherche cesse de charger, alors la requête reste disponible pour réessayer.

## Points à valider
Maquettes [PC](../maquettes/NodeFriends-recherche-PC.webp) et [mobile](../maquettes/NodeFriends-recherche-mobile.webp) validées. La recherche publique, l’indexation et les suggestions restent hors de ce périmètre.

## Références
En-têtes des maquettes validées ; écrans « Amis », « Groupes », « Messagerie » ; [groupes](spec-26-groupes-adhesion-et-roles.md) ; [messagerie](spec-27-messagerie-droits-et-envoi.md).
- [ADR-018 — Groupes et modération](../adrs/adr-018-groupes-et-moderation.md)
- [ADR-021 — Recherche globale](../adrs/adr-021-recherche-globale.md)
