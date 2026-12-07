# T-25.03 — Recetter un lien ou favori après retrait ou changement d’audience

- **Fonctionnalité :** [F-25 · Enregistrés et partage](../fonctionnalites/f-25-enregistres-et-partage.md)
- **Type :** Recette
- **Lot indicatif :** MVP public proposé
- **État :** À faire, dans le périmètre et le lot retenus
- **Références :** [SPEC-25 · Enregistrés et partage](../specs/spec-25-enregistres-et-partage.md) · [Sommaire des tâches](README.md)

## Objectif

Recetter un lien ou favori après retrait ou changement d’audience.

## Périmètre et travail

- **EF-25.3** — Proposition MVP.** L’action **Partager** permet de copier le lien vers le détail, sans modifier l’audience. L’ouverture du lien est soumise aux droits actuels du destinataire.
- **EF-25.4** — Proposition MVP.** Si un post n’est plus accessible, ne pas afficher son contenu dans **Enregistrés**, ni en aperçu d’un lien. Préserver les autres enregistrements.

## Dépendances et décisions

- [T-25.01 · Raccorder Enregistrer et retirer un enregistrement](./t-25-01-raccorder-enregistrer-et-retirer-un-enregistrement.md)
- [T-25.02 · Préparer le partage qui conserve l’audience de l’original](./t-25-02-preparer-le-partage-qui-conserve-laudience-de-loriginal.md)
- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-39 · Liens directs, états d’accès et navigation](../fonctionnalites/f-39-liens-et-perte-acces.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-25.3** — Étant donné un lien copié pour un post destiné aux amis, quand un ami autorisé l’ouvre, alors il voit le même post, sans changement d’audience.
- [ ] **CA-25.4** — Étant donné ce même lien, quand une personne exclue l’ouvre, alors aucun contenu du post ne lui est révélé.
- [ ] **CA-25.5** — Étant donné un post devenu inaccessible, quand on consulte ses enregistrés, alors il ne divulgue plus d’information et les autres éléments restent consultables.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
