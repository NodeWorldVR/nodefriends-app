# T-20.01 — Définir la matrice auteur, ami, autre membre, invité et groupe

- **Fonctionnalité :** [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- **Type :** Cadrage fonctionnel
- **Lot indicatif :** Socle bêta ; catalogue d’audiences à arbitrer
- **État :** À cadrer ; ne vaut pas autorisation de trancher
- **Références :** [SPEC-20 · Droits et audiences des contenus](../specs/spec-20-droits-et-audiences.md) · [Sommaire des tâches](README.md)

## Objectif

Définir la matrice auteur, ami, autre membre, invité et groupe.

## Périmètre et travail

- **EF-20.1** — **Confirmé.** La création présente un sélecteur d’audience ; l’exemple Lisbonne est réglé sur « Amis » et le détail du même post indique « Amis ». Cet exemple ne fixe pas une valeur par défaut.
- **EF-20.5** — **Bloqué par arbitrage.** Définir les audiences disponibles, la valeur par défaut, le changement après publication, la relation avec l’appartenance à un groupe et la portée du partage hors session.

## Dépendances et décisions

- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [A-01 · Peut-on lire une publication « Public » sans être connecté ?](./t-00-01-faire-valider-a-01-peut-on-lire-une-publication-public-sans-etre-connecte.md)
- [A-11 · Quelle audience par défaut et quels champs de profil ?](./t-00-11-faire-valider-a-11-quelle-audience-par-defaut-et-quels-champs-de-profil.md)
- [A-07 · Comment entre-t-on dans un groupe ?](./t-00-07-faire-valider-a-07-comment-entre-t-on-dans-un-groupe.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-20.1** — Étant donné la création du post Lisbonne réglée sur « Amis », quand le détail du même exemple s’affiche, alors il indique « Amis » ; aucun défaut global n’est inféré.
- [ ] **CA-20.3** — Étant donné une demande d’ami en attente, quand le destinataire ouvre un lien vers un post « Amis » de l’autre membre, alors la demande ne lui donne pas accès.

## Livrable attendu

Obtenir une règle produit écrite avec son périmètre, ou documenter le blocage. Mettre à jour les exigences concernées sans convertir une proposition en décision.
