# T-25.02 — Préparer le partage qui conserve l’audience de l’original

- **Fonctionnalité :** [F-25 · Enregistrés et partage](../fonctionnalites/f-25-enregistres-et-partage.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** Socle bêta
- **État :** Copie et repartage respectant les droits de l’original, vérifiés en local
- **Références :** [SPEC-25 · Enregistrés et partage](../specs/spec-25-enregistres-et-partage.md) · [Sommaire des tâches](README.md)

## Objectif

Préparer le partage qui conserve l’audience de l’original.

## Périmètre et travail

- **EF-25.3** — **Confirmé.** L’action **Partager** permet de copier le lien vers le détail, sans modifier l’audience. L’ouverture du lien est soumise aux droits actuels du destinataire.
- **EF-25.5** — **Périmètre retenu.** Pas de collections d’enregistrés au MVP. Le repartage interne simple ou avec texte garde les droits de l’original ; aucun repartage de groupe dans le fil personnel.

- Décision appliquée : Un lien vers un post ne modifie pas l’audience ; un post Public reste lisible sans compte. Ne pas déduire la portée de l’aperçu externe.

## Dépendances et décisions

- [ADR-015](../adrs/adr-015-publication-et-visibilite.md)

- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-39 · Liens directs, états d’accès et navigation](../fonctionnalites/f-39-liens-et-perte-acces.md)
- [A-01 · Peut-on lire une publication « Public » sans être connecté ?](./t-00-01-faire-valider-a-01-peut-on-lire-une-publication-public-sans-etre-connecte.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-25.3** — Étant donné un lien copié pour un post destiné aux amis, quand un ami autorisé l’ouvre, alors il voit le même post, sans changement d’audience.
- [x] **CA-25.4** — Étant donné ce même lien, quand une personne exclue l’ouvre, alors aucun contenu du post ne lui est révélé.

- [x] **Recette de l’arbitrage** — Copier deux liens, Public et Amis, puis les ouvrir anonymement : seul le premier donne accès au post.

**Recette locale.** Copier les liens Public et Amis ne change pas les adresses de détail. Sans connexion seul Public s’affiche. Un ami connecté ouvre le même post Amis sans modifier son audience. Le repartage ne donne pas accès à un post masqué ; les aperçus externes ne sont pas activés par cette décision.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
