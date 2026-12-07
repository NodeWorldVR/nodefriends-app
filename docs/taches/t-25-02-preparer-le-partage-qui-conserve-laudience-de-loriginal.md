# T-25.02 — Préparer le partage qui conserve l’audience de l’original

- **Fonctionnalité :** [F-25 · Enregistrés et partage](../fonctionnalites/f-25-enregistres-et-partage.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** MVP public proposé
- **État :** À préparer ; effets finaux à confirmer via les arbitrages liés
- **Références :** [SPEC-25 · Enregistrés et partage](../specs/spec-25-enregistres-et-partage.md) · [Sommaire des tâches](README.md)

## Objectif

Préparer le partage qui conserve l’audience de l’original.

## Périmètre et travail

- **EF-25.3** — Proposition MVP.** L’action **Partager** permet de copier le lien vers le détail, sans modifier l’audience. L’ouverture du lien est soumise aux droits actuels du destinataire.
- **EF-25.5** — Après MVP.** Collections d’enregistrés ou repartage sous forme de nouveau post à étudier séparément ; aucune extension de visibilité implicite.

## Dépendances et décisions

- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-39 · Liens directs, états d’accès et navigation](../fonctionnalites/f-39-liens-et-perte-acces.md)
- [A-01 · Peut-on lire une publication « Public » sans être connecté ?](./t-00-01-faire-valider-a-01-peut-on-lire-une-publication-public-sans-etre-connecte.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-25.3** — Étant donné un lien copié pour un post destiné aux amis, quand un ami autorisé l’ouvre, alors il voit le même post, sans changement d’audience.
- [ ] **CA-25.4** — Étant donné ce même lien, quand une personne exclue l’ouvre, alors aucun contenu du post ne lui est révélé.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
