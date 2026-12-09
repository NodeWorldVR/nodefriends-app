# T-08.03 — Présenter l’entrée de création sans présumer des droits

- **Fonctionnalité :** [F-08 · Groupes](../fonctionnalites/f-08-groupes.md)
- **Type :** Recette / consolidation
- **Lot indicatif :** MVP public proposé
- **État :** Création et modes demande/adhésion vérifiés ; invitations à suivre
- **Références :** [SPEC-08 · Groupes](../specs/spec-08-groupes.md) · [Sommaire des tâches](README.md)

## Objectif

Présenter l’entrée de création sans présumer des droits.

## Périmètre et travail

- **EF-08.2** — L’écran montre un raccourci de création ; les détails de création, de gestion et d’adhésion ne sont pas encore maquettés.

- Décision appliquée : Le contrôle d’admission incombe au responsable ; la création est explicitement ouverte aux membres bêta.

- **EF-08.4** — **Confirmé.** Tout membre admis à la bêta peut créer un groupe et en devient responsable. Le nom et le type Ouvert/Privé sont obligatoires. La description et la couverture sont facultatives. En l’absence de couverture, afficher l’image neutre.

## Dépendances et décisions

- [ADR-018](../adrs/adr-018-groupes-et-moderation.md)

- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-26 · Groupes, adhésion et rôles](../fonctionnalites/f-26-groupes-adhesion-et-roles.md)
- [A-07 · Comment entre-t-on dans un groupe ?](./t-00-07-faire-valider-a-07-comment-entre-t-on-dans-un-groupe.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-08.2** — Les invitations sont distinguées de la liste des groupes.

- [ ] **Recette de l’arbitrage** — Le groupe ouvert et le groupe privé exposent des chemins d’adhésion distincts.

**Recette locale.** Sans image, l’annuaire et la fiche affichent la couverture neutre. Un fichier ajouté est normalisé sans métadonnées et servi uniquement aux membres connectés via NodeFriends. Les invités et non-propriétaires ne gagnent pas de droits de gestion.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
