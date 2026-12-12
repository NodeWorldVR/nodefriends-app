# T-12.01 — Présenter les options de visibilité et les règles de contact

- **Fonctionnalité :** [F-12 · Paramètres : Confidentialité](../fonctionnalites/f-12-parametres-confidentialite.md)
- **Type :** Cadrage et réalisation
- **Lot indicatif :** Socle bêta
- **État :** Réalisé et vérifié en SSR local, avec NodeWorld et Messenger simulés
- **Références :** [SPEC-12 · Paramètres : Confidentialité](../specs/spec-12-parametres-confidentialite.md) · [Sommaire des tâches](README.md)

## Objectif

Présenter les options de visibilité et les règles de contact.

## Périmètre et travail

- [Interface et vérification · EF-12.3 · CA-12.2](../specs/spec-12-parametres-confidentialite.md#interface-et-vérification)

- **EF-12.1** — La page distingue visibilité du profil, audience par défaut des publications, demandes d’amis, nouveaux messages et comptes bloqués.

- Décision appliquée : Mes amis par défaut, ou Moi uniquement pour les détails du profil. Le mini-profil, les droits de contact et les audiences des publications ne changent pas.

- Décision appliquée : La section Règles de contact présente les demandes d’amis et les nouveaux messages, avec deux liens vers les espaces existants. Aucun formulaire ou filtre supplémentaire ; l’autorisation des envois reste celle de Messenger.

## Dépendances et décisions

- [ADR-017](../adrs/adr-017-messagerie-partagee-et-blocage.md)

- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-21 · Blocage et masquage](../fonctionnalites/f-21-blocage-et-masquage.md)
- [A-03 · Que doit faire un blocage ?](./t-00-03-faire-valider-a-03-que-doit-faire-un-blocage.md)
- [A-06 · Qui peut écrire à qui ?](./t-00-06-faire-valider-a-06-qui-peut-ecrire-a-qui.md)
- [A-11 · Quelle audience par défaut et quels champs de profil ?](./t-00-11-faire-valider-a-11-quelle-audience-par-defaut-et-quels-champs-de-profil.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] [E2E-29](../qualite/e2e/e2e-29.md) : depuis une session amie, vérifier la fiche, le lien À propos et le refus du fichier de couverture. Vérifier la réactivation et les droits préexistants.

- [x] **CA-12.2 (profil)** — Les détails et le fichier de couverture sont protégés aussi lors d’une ouverture directe.

- [x] **Recette du rappel** — Les deux liens ouvrent Amis et Messagerie. Aucun champ de réglage n’apparaît pour les demandes ou les nouveaux messages. Les tests de Messagerie restent indépendants de ce rappel.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
