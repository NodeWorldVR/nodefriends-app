# T-18.02 — Appliquer la visibilité à chaque information du profil

- **Fonctionnalité :** [F-18 · Profils publics et profils d’autres membres](../fonctionnalites/f-18-profils-publics.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** MVP public proposé
- **État :** À préparer ; mise en œuvre et recette non réalisées
- **Références :** [SPEC-18 · Profils publics et profils d’autres membres](../specs/spec-18-profils-publics.md) · [Sommaire des tâches](README.md)

## Objectif

Appliquer la visibilité à chaque information du profil.

## Périmètre et travail

- **EF-18.2** — **Proposition MVP.** Ouvrir le profil d’un autre membre présente son identité affichée et les seules sections accessibles au lecteur. Les commandes de modification du propriétaire n’y figurent pas.
- **EF-18.3** — **Proposition MVP.** Les actions de relation reflètent l’état réel : ajouter, demande en attente ou relation existante, selon les permissions. « Envoyer un message » n’est proposé que lorsque la règle d’accès à la messagerie l’autorise.

- Décision appliquée : Appliquer le mini-profil anonyme sans empêcher la lecture des posts explicitement publics.

## Dépendances et décisions

- [ADR-015](../adrs/adr-015-publication-et-visibilite.md)

- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-21 · Blocage et masquage](../fonctionnalites/f-21-blocage-et-masquage.md)
- [A-11 · Quelle audience par défaut et quels champs de profil ?](./t-00-11-faire-valider-a-11-quelle-audience-par-defaut-et-quels-champs-de-profil.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-18.2** — Étant donné le profil accessible d’un autre membre, quand le lecteur l’ouvre, alors il voit l’identité affichée et ne voit pas de bouton de modification du profil.
- [ ] **CA-18.3** — Étant donné une demande d’ami déjà envoyée, quand le demandeur rouvre le profil de l’autre membre, alors l’état de demande en cours remplace le bouton d’ajout initial.
- [ ] **CA-18.4** — Étant donné un média hors audience, quand le lecteur consulte « Médias », alors aucune miniature, aucun extrait et aucun compteur issu de cet élément ne s’affiche.

- [ ] **Recette de l’arbitrage** — Visiter un profil et un post Public hors connexion : seuls les trois champs du mini-profil sont présentés, mais le post s’ouvre.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
