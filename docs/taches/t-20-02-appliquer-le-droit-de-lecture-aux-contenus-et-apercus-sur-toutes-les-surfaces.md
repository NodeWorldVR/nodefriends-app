# T-20.02 — Appliquer le droit de lecture aux contenus et aperçus sur toutes les surfaces

- **Fonctionnalité :** [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** Socle bêta ; Public et défaut Amis validés, règles complémentaires ouvertes
- **État :** Appliqué et testé au détail des publications texte ; fil, aperçus et médias non recettés
- **Références :** [SPEC-20 · Droits et audiences des contenus](../specs/spec-20-droits-et-audiences.md) · [Sommaire des tâches](README.md)

## Objectif

Appliquer le droit de lecture aux contenus et aperçus sur toutes les surfaces.

## Périmètre et travail

- **EF-20.2** — **Confirmé.** Une publication « Amis » est accessible à son auteur et aux amis autorisés. Une demande non acceptée ne suffit pas. Ni l’écran de détail, ni une URL partagée, ni la Galerie ne contournent l’audience.
- **EF-20.3** — **Proposition MVP.** Les médias joints, légendes, commentaires et réactions d’une publication non accessible ne sont pas présentés au lecteur concerné, y compris via un aperçu de lien.

- Décision appliquée : Appliquer l’audience choisie au détail et aux aperçus ; une lecture hors session ne requiert pas la bêta pour un post Public.

## Dépendances et décisions

- [ADR-015](../adrs/adr-015-publication-et-visibilite.md)

- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [A-01 · Peut-on lire une publication « Public » sans être connecté ?](./t-00-01-faire-valider-a-01-peut-on-lire-une-publication-public-sans-etre-connecte.md)
- [A-03 · Que doit faire un blocage ?](./t-00-03-faire-valider-a-03-que-doit-faire-un-blocage.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-20.1** — Étant donné la création du post Lisbonne réglée sur « Amis », quand le détail du même exemple s’affiche, alors il indique « Amis ».
- [ ] **CA-20.2** — Étant donné un post « Amis » et un ami admissible, quand cet ami ouvre le même post depuis la Galerie puis depuis son lien, alors le post est accessible dans les deux cas.
- [ ] **CA-20.4** — Étant donné un post « Amis » et un lecteur non autorisé, quand ce lecteur ouvre le post ou un lien de média joint, alors ni le média ni l’aperçu du post ne lui sont présentés.

- [ ] **Recette de l’arbitrage** — Un lien et son média ne révèlent pas un post Amis hors session ; le cas Public ne force pas de connexion.

Recette locale SSR + PostgreSQL : un visiteur et un non-ami, y compris avec demande en attente, ne reçoivent pas le contenu Amis ; l’ami confirmé le reçoit puis perd l’accès après retrait. Le blocage masque le post Public entre les comptes concernés, dans les deux sens, sans retirer le droit Public du visiteur anonyme. Cette preuve ne couvre ni les galeries, ni les médias, ni le vrai service NodeWorld.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
