# T-18.02 — Appliquer la visibilité à chaque information du profil

- **Fonctionnalité :** [F-18 · Profils publics et profils d’autres membres](../fonctionnalites/f-18-profils-publics.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** MVP public proposé
- **État :** Détails et médias vérifiés localement ; actions de relation à arbitrer
- **Références :** [SPEC-18 · Profils publics et profils d’autres membres](../specs/spec-18-profils-publics.md) · [Sommaire des tâches](README.md)

## Objectif

Appliquer la visibilité à chaque information du profil.

## Périmètre et travail

- **EF-18.2** — **Proposition MVP.** Ouvrir le profil d’un autre membre présente son identité affichée et les seules sections accessibles au lecteur. Les commandes de modification du propriétaire n’y figurent pas.
- **EF-18.3** — **Proposition MVP.** Les actions de relation reflètent l’état réel : ajouter, demande en attente ou relation existante, selon les permissions. « Envoyer un message » n’est proposé que lorsque la règle d’accès à la messagerie l’autorise.

- Décision appliquée : Appliquer le mini-profil anonyme sans empêcher la lecture des posts explicitement publics.

## Dépendances et décisions

La couverture, la bio, la ville, les centres d’intérêt et « Membre depuis » ne sont affichés qu’au titulaire et à ses amis confirmés. Un membre connecté non ami conserve le mini-profil et les onglets Publications et Médias, filtrés selon les droits de lecture de chaque post. Les publications Amis exigent l’amitié ; les posts de groupe suivent les droits propres du lecteur dans le groupe. Hors connexion, la fiche reste limitée au mini-profil et aux posts personnels Publics.

- [ADR-015](../adrs/adr-015-publication-et-visibilite.md)

- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-21 · Blocage et masquage](../fonctionnalites/f-21-blocage-et-masquage.md)
- [A-11 · Quelle audience par défaut et quels champs de profil ?](./t-00-11-faire-valider-a-11-quelle-audience-par-defaut-et-quels-champs-de-profil.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-18.2** — Étant donné le profil accessible d’un autre membre, quand le lecteur l’ouvre, alors il voit l’identité affichée et ne voit pas de bouton de modification du profil.
- [ ] **CA-18.3** — Étant donné une demande d’ami déjà envoyée, quand le demandeur rouvre le profil de l’autre membre, alors l’état de demande en cours remplace le bouton d’ajout initial.
- [x] **CA-18.4** — Étant donné un média hors audience, quand le lecteur consulte « Médias », alors aucune miniature, aucun extrait et aucun compteur issu de cet élément ne s’affiche.

- [ ] **Recette de l’arbitrage** — Visiter un profil et un post Public hors connexion : seuls les trois champs du mini-profil sont présentés, mais le post s’ouvre.

**Recette locale :** `tests/public-profile.unit.test.ts` et étape T-18.02 de `tests/e2e-db/own-profile.spec.ts`. Un ami confirmé obtient les détails et la couverture ; une demande en attente ou un retrait d’amitié n’ouvre pas la couverture. Les droits de groupe valides restent indépendants. CA-18.3 sur les actions de relation n’est pas fermé.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
