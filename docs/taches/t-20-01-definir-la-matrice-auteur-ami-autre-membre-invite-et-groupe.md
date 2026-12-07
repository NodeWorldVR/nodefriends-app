# T-20.01 — Définir la matrice auteur, ami, autre membre, invité et groupe

- **Fonctionnalité :** [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- **Type :** Cadrage fonctionnel
- **Lot indicatif :** Socle bêta ; Public et défaut Amis validés, règles complémentaires ouvertes
- **État :** À cadrer ou réaliser selon le périmètre validé ; points ouverts à arbitrer
- **Références :** [SPEC-20 · Droits et audiences des contenus](../specs/spec-20-droits-et-audiences.md) · [Sommaire des tâches](README.md)

## Objectif

Définir la matrice auteur, ami, autre membre, invité et groupe.

## Périmètre et travail

- **EF-20.1** — **Confirmé.** La création présente un sélecteur d’audience ; l’exemple Lisbonne est réglé sur « Amis » et le détail du même post indique « Amis ». La valeur initiale Amis est confirmée indépendamment de la maquette.
- **EF-20.5** — Voir le périmètre confirmé et les points ouverts dans l’ADR lié.

- Décision appliquée : Mettre en œuvre Public lisible hors session, Amis initial et mini-profil public selon A-01/A-11 ; traiter l’accès aux posts des groupes ouverts hors session à part.

## Dépendances et décisions

- [ADR-015](../adrs/adr-015-publication-et-visibilite.md)

- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [A-01 · Peut-on lire une publication « Public » sans être connecté ?](./t-00-01-faire-valider-a-01-peut-on-lire-une-publication-public-sans-etre-connecte.md)
- [A-11 · Quelle audience par défaut et quels champs de profil ?](./t-00-11-faire-valider-a-11-quelle-audience-par-defaut-et-quels-champs-de-profil.md)
- [A-07 · Comment entre-t-on dans un groupe ?](./t-00-07-faire-valider-a-07-comment-entre-t-on-dans-un-groupe.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-20.1** — Étant donné la création du post Lisbonne réglée sur « Amis », quand le détail du même exemple s’affiche, alors il indique « Amis ».
- [ ] **CA-20.3** — Étant donné une demande d’ami en attente, quand le destinataire ouvre un lien vers un post « Amis » de l’autre membre, alors la demande ne lui donne pas accès.

- [ ] **Recette de l’arbitrage** — Sans compte, un lecteur accède à Public mais ne voit pas un post Amis ; ces droits ne fixent ni l’indexation ni les interactions.

## Livrable attendu

Obtenir une règle produit écrite avec son périmètre, ou documenter le blocage. Mettre à jour les exigences concernées sans convertir une proposition en décision.
