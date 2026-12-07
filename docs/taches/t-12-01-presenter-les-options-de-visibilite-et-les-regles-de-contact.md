# T-12.01 — Présenter les options de visibilité et les règles de contact

- **Fonctionnalité :** [F-12 · Paramètres : Confidentialité](../fonctionnalites/f-12-parametres-confidentialite.md)
- **Type :** Cadrage et réalisation
- **Lot indicatif :** Socle bêta
- **État :** À préparer ; effets finaux à confirmer via les arbitrages liés
- **Références :** [SPEC-12 · Paramètres : Confidentialité](../specs/spec-12-parametres-confidentialite.md) · [Sommaire des tâches](README.md)

## Objectif

Présenter les options de visibilité et les règles de contact.

## Périmètre et travail

- **EF-12.1** — La page distingue visibilité du profil, audience par défaut des publications, demandes d’amis, nouveaux messages et comptes bloqués.

## Dépendances et décisions

- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-21 · Blocage et masquage](../fonctionnalites/f-21-blocage-et-masquage.md)
- [A-03 · Que doit faire un blocage ?](./t-00-03-faire-valider-a-03-que-doit-faire-un-blocage.md)
- [A-06 · Qui peut écrire à qui ?](./t-00-06-faire-valider-a-06-qui-peut-ecrire-a-qui.md)
- [A-11 · Quelle audience par défaut et quels champs de profil ?](./t-00-11-faire-valider-a-11-quelle-audience-par-defaut-et-quels-champs-de-profil.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-12.2** — Les contrôles de visibilité s’appliquent aussi lorsque quelqu’un tente d’accéder à un contenu par lien direct.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
