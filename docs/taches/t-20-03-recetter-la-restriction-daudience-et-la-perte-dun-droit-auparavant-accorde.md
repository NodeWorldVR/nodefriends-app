# T-20.03 — Recetter la restriction d’audience et la perte d’un droit auparavant accordé

- **Fonctionnalité :** [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- **Type :** Recette
- **Lot indicatif :** Socle bêta
- **État :** Vérifié en local avec l’API NodeWorld simulée ; recette réelle en attente
- **Références :** [SPEC-20 · Droits et audiences des contenus](../specs/spec-20-droits-et-audiences.md) · [Sommaire des tâches](README.md)

## Objectif

Recetter la restriction d’audience et la perte d’un droit auparavant accordé.

## Périmètre et travail

- **EF-20.3** — **Proposition MVP.** Les médias joints, légendes, commentaires et réactions d’une publication non accessible ne sont pas présentés au lecteur concerné, y compris via un aperçu de lien.
- **EF-20.4** — **Proposition MVP.** Après retrait de l’amitié ou restriction d’audience, une nouvelle consultation applique le droit courant et ne confirme pas le succès d’une interaction devenue interdite.

- Décision appliquée : Vérifier après changement d’accès qu’un ancien lien ne contourne pas l’audience applicable.

## Dépendances et décisions

- [ADR-015](../adrs/adr-015-publication-et-visibilite.md)

- [T-20.01 · Définir la matrice auteur, ami, autre membre, invité et groupe](./t-20-01-definir-la-matrice-auteur-ami-autre-membre-invite-et-groupe.md)
- [T-20.02 · Appliquer le droit de lecture aux contenus et aperçus sur toutes les surfaces](./t-20-02-appliquer-le-droit-de-lecture-aux-contenus-et-apercus-sur-toutes-les-surfaces.md)
- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [A-01 · Peut-on lire une publication « Public » sans être connecté ?](./t-00-01-faire-valider-a-01-peut-on-lire-une-publication-public-sans-etre-connecte.md)
- [A-03 · Que doit faire un blocage ?](./t-00-03-faire-valider-a-03-que-doit-faire-un-blocage.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-20.4** — Étant donné un post « Amis » et un lecteur non autorisé, quand ce lecteur ouvre le post ou un lien de média joint, alors ni le média ni l’aperçu du post ne lui sont présentés.
- [x] **CA-20.5** — Étant donné un ancien ami qui a conservé le lien, quand il rouvre le post après retrait de la relation, alors la vue ne contient ni légende ni commentaires du post.
- [x] **CA-20.6** — Étant donné une vue précédemment ouverte par un ami, quand son droit disparaît et qu’il tente de réagir, alors l’action ne s’affiche pas comme réussie.

- [x] **Recette de l’arbitrage** — Comparer avant/après retrait de l’autorisation : le contenu, ses médias et son aperçu ne s’affichent plus pour la personne non autorisée.

## Résultats locaux

Playwright a exécuté les parcours Amis et cycle de publication sur NodeFriends SSR avec PostgreSQL jetable et identité NodeWorld simulée. Après retrait de l’amitié, le lien Amis rend un 404 neutre sans texte ni commentaire et le lien de média ne transmet aucun octet. Après le passage d’un post de Public à Amis, le lecteur dont l’onglet est resté ouvert reçoit une erreur lorsqu’il tente de changer sa réaction. La nouvelle réaction n’est ni affichée ni enregistrée ; l’ancienne réaction reste en base. Les droits courants empêchent aussi l’écriture d’un commentaire.

La recette ne décide pas des aperçus externes. Le service NodeWorld réel n’a pas été exercé.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
