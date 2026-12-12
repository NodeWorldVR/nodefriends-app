# T-29.02 — Collecter un motif et confirmer la prise en compte sans fuite

- **Fonctionnalité :** [F-29 · Signalements](../fonctionnalites/f-29-signalements.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** Bêta fermée puis MVP public proposé
- **État :** Motif obligatoire, réception et dédoublonnage raccordés ; revue à faire
- **Références :** [SPEC-29 · Signalements](../specs/spec-29-signalements.md) · [Sommaire des tâches](README.md)

## Objectif

Collecter un motif et confirmer la prise en compte sans fuite.

## Périmètre et travail

- [Interface et vérification · EF-29.2 · CA-29.3](../specs/spec-29-signalements.md#interface-et-vérification)

- **EF-29.2** — **Confirmé pour le MVP.** Afficher la cible et demander un motif obligatoire, avec un champ de détails facultatif. Annuler avant confirmation ne transmet aucun dossier.
- **EF-29.3** — **Proposition MVP :** Après un envoi reconnu, afficher un accusé compréhensible ; la répétition de la même action ou le réessai après une réponse incertaine ne doit pas faire croire à plusieurs dossiers correspondant à une seule soumission.
- **EF-29.4** — **Proposition MVP :** Ne pas révéler l’identité du déclarant à la personne signalée dans l’interface standard. Le signalement seul ne masque pas publiquement la cible ni n’informe ses autres lecteurs.

**Motifs communs validés :** harcèlement ; haine ou discrimination ; violence ou menaces ; contenu sexuel ; sexualisation d’adultes ; sexualisation d’enfants ; mise en danger de mineurs ; spam ; arnaque ou usurpation d’identité ; atteinte à la vie privée ; autre.

## Dépendances et décisions

- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [A-08 · Qui modère, avec quels pouvoirs et quel recours ?](./t-00-08-faire-valider-a-08-qui-modere-avec-quels-pouvoirs-et-quel-recours.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-29.2** — **Étant donné** que un formulaire est ouvert sans motif, **quand** le membre essaie de l’envoyer, **alors** il obtient une aide et aucun dossier confirmé.
- [ ] **CA-29.3** — **Étant donné** que un motif a été renseigné, **quand** le membre annule avant envoi, **alors** aucun accusé de réception n’apparaît.
- [ ] **CA-29.4** — **Étant donné** que la soumission a été reconnue puis retentée, **quand** le même acte est rejoué, **alors** l’interface ne présente pas deux signalements distincts comme s’ils avaient été voulus.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
