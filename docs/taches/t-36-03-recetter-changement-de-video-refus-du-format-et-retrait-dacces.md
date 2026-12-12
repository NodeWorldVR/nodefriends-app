# T-36.03 — Recetter changement de vidéo, refus du format et retrait d’accès

- **Fonctionnalité :** [F-36 · Shorts : lecture, éligibilité et retour](../fonctionnalites/f-36-shorts-lecture-et-publication.md)
- **Type :** Recette
- **Lot indicatif :** MVP public proposé ; lot à confirmer
- **État :** Lecture, retour et retrait d’accès recettés localement ; son réel et import lourd à vérifier
- **Références :** [SPEC-36 · Shorts : lecture, éligibilité et retour](../specs/spec-36-shorts-lecture-et-publication.md) · [Sommaire des tâches](README.md)

## Objectif

Recetter changement de vidéo, refus du format et retrait d’accès.

## Périmètre et travail

- **EF-36.1** — **Confirmé.** Shorts ouvre une vue plein écran, vidéo verticale, défilement vertical et un seul Short au premier plan. La navigation globale ne reste pas visible dans le lecteur.
- **EF-36.3** — **Proposition MVP.** Prévoir une sortie visible et une commande alternative au geste vertical. Quand le lecteur change de vidéo ou quitte la vue, seul le contenu au premier plan peut jouer.
- **EF-36.4** — **Proposition MVP.** Un fichier non accepté comme Short ne devient pas automatiquement un post vidéo. L’auteur peut ajuster son choix sans confondre échec et réussite.

- Décision appliquée : Distinguer refus d’un fichier hors réglages retenus et perte d’accès pendant la lecture. Ne présumer d’aucune limite non approuvée.

## Dépendances et décisions

- [ADR-020](../adrs/adr-020-medias-du-mvp.md)

- [T-36.01 · Valider les règles d’éligibilité d’un Short](./t-36-01-valider-les-regles-deligibilite-dun-short.md)
- [T-36.02 · Intégrer le lecteur vertical avec une sortie explicite](./t-36-02-integrer-le-lecteur-vertical-avec-une-sortie-explicite.md)
- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-23 · Médias et accessibilité](../fonctionnalites/f-23-medias-et-accessibilite.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-36.2** — Quand le membre avance verticalement, alors un seul Short est au premier plan, sans chevauchement audio (proposition pour l’audio).
- [x] **CA-36.3** — Quand le membre quitte le lecteur, alors il revient à l’onglet et à la position d’origine ; si Shorts a été ouvert par lien direct, il revient à Classique.
- [x] **CA-36.4** — Étant donné un média refusé, quand l’auteur essaie de le publier comme Short, alors l’écran ne le confirme pas comme publié (proposition).
- [x] **CA-36.5** — Étant donné une vidéo devenue inaccessible, quand le membre revient dessus dans le lecteur, alors le média n’est plus lisible (proposition).

- [ ] **Recette de l’arbitrage** — Quand un Short devient inaccessible, les actions et médias privés de la vidéo ne restent pas consultables.

- [ ] **CA-36.6** — Accepter un MP4 vertical 9:16 aux limites de 90 s et 150 Mo ; tester séparément un dépassement de durée, de poids, un MP4 hors 9:16 et un fichier non MP4.

**Périmètre de la preuve.** Recette locale : un seul Short actif et commandes suivantes sur mobile, application du retour contextuel, lecture refusée après retrait des droits. La simulation vérifie la mise en pause et le repli muet lorsque le navigateur bloque le son ; elle ne mesure pas le mixage sur appareil réel. Les bornes de durée et le refus de longueur déclarée sont testés, pas un import de 150 Mo pile de bout en bout.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
