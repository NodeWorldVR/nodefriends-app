# F-29 — Signalements

- **Lot indicatif :** Bêta fermée puis MVP public proposé
- **État :** Collecte raccordée ; file de revue, recours et déclenchement de la purge restent à faire.
- **Source de vérité :** [SPEC-29 · Signalements](../specs/spec-29-signalements.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Donner une voie de recours lorsqu’un contenu, une interaction ou un comportement paraît abusif, sans transformer le signalement en sanction automatique.

## Acteurs et contexte

- Membre connecté qui peut atteindre la cible ou un point de signalement autorisé.
- Personne potentiellement mise en cause ; équipe habilitée chargée de traiter les signalements.
- Aucun parcours de signalement n’a été confirmé par les maquettes existantes.

## Périmètre fonctionnel et niveau de validation

- **EF-29.1** — **Confirmé pour le MVP.** Signaler tout type de contenu depuis son point d’accès autorisé : publication, média, commentaire, profil, groupe ou message Messenger. La cible affichée est l’objet sélectionné, pas automatiquement son auteur.
- **EF-29.2** — **Confirmé pour le MVP.** Afficher la cible et demander un motif obligatoire, avec un champ de détails facultatif. Annuler avant confirmation ne transmet aucun dossier.
- **EF-29.3** — **Proposition MVP :** Après un envoi reconnu, afficher un accusé compréhensible ; la répétition de la même action ou le réessai après une réponse incertaine ne doit pas faire croire à plusieurs dossiers correspondant à une seule soumission.
- **EF-29.4** — **Proposition MVP :** Ne pas révéler l’identité du déclarant à la personne signalée dans l’interface standard. Le signalement seul ne masque pas publiquement la cible ni n’informe ses autres lecteurs.
- **EF-29.5** — **Proposition après MVP :** Proposer au déclarant un suivi ou une notification de mise à jour dont le contenu ne révèle pas la situation privée ou les sanctions précises concernant d’autres comptes.

> **Arbitrage produit validé.** Traitement humain : responsables de groupe pour les retraits dans leur groupe ; équipe NodeFriends pour le hors-groupe ou les cas graves. Recours simple au MVP sans révéler le signalant ; ne pas promettre un suivi détaillé au déclarant.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

**Motifs communs validés :** harcèlement ; haine ou discrimination ; violence ou menaces ; contenu sexuel ; sexualisation d’adultes ; sexualisation d’enfants ; mise en danger de mineurs ; spam ; arnaque ou usurpation d’identité ; atteinte à la vie privée ; autre.

**Messenger :** avant de confirmer l’envoi à la modération, le signalant voit le message signalé et les éléments de contexte qu’il a choisis : jusqu’à cinq autres messages de la même conversation. Aucun message non sélectionné n’est joint. Les extraits sont réservés à l’équipe de modération NodeFriends et supprimés 30 jours après la clôture définitive du dossier, après recours s’il y en a un.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-29.01](../taches/t-29-01-proposer-le-signalement-depuis-les-surfaces-retenues.md) | Proposer le signalement depuis les surfaces retenues | Cadrage et réalisation |
| [T-29.02](../taches/t-29-02-collecter-un-motif-et-confirmer-la-prise-en-compte-sans-fuite.md) | Collecter un motif et confirmer la prise en compte sans fuite | Réalisation / intégration |
| [T-29.03](../taches/t-29-03-recetter-doublon-acces-retire-et-protection-de-lidentite-du-declarant.md) | Recetter doublon, accès retiré et protection de l’identité du déclarant | Recette |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- [F-16 · Inscription et accès](f-16-inscription-et-acces.md)
- [F-20 · Droits et audiences des contenus](f-20-droits-et-audiences.md)

**Décisions liées :** [A-08](../taches/t-00-08-faire-valider-a-08-qui-modere-avec-quels-pouvoirs-et-quel-recours.md)

- Bloqué par arbitrage : types de cibles, motifs, catégories urgentes, choix et consentement liés aux messages privés, suivi et contenu des accusés.
- À préciser : droits de consultation hors Messenger, preuves non textuelles et escalade.

## Validation de la fonctionnalité

- [ ] **CA-29.1** — **Étant donné** que un membre consulte une publication signalable, **quand** il ouvre le formulaire depuis ce post, **alors** la cible indiquée est le post et non le compte.
- [ ] **CA-29.2** — **Étant donné** que un formulaire est ouvert sans motif, **quand** le membre essaie de l’envoyer, **alors** il obtient une aide et aucun dossier confirmé.
- [ ] **CA-29.3** — **Étant donné** que un motif a été renseigné, **quand** le membre annule avant envoi, **alors** aucun accusé de réception n’apparaît.
- [ ] **CA-29.4** — **Étant donné** que la soumission a été reconnue puis retentée, **quand** le même acte est rejoué, **alors** l’interface ne présente pas deux signalements distincts comme s’ils avaient été voulus.
- [ ] **CA-29.5** — **Étant donné** que un dossier vient d’être reçu sans décision, **quand** la personne signalée consulte le contenu, **alors** elle n’apprend pas qui l’a signalée et l’état visible ne change pas par le seul signalement.

## Maquettes et références

- [Index des 22 maquettes](../maquettes/README.md)
- [ADR-018](../adrs/adr-018-groupes-et-moderation.md)
