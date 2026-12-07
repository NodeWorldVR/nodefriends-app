# SPEC-29 — Signalements

**Statut :** Les mentions « Confirmé » reprennent une demande ou une maquette validée. Les propositions et critères associés restent à valider avant implémentation.

## Objectif

Donner une voie de recours lorsqu’un contenu, une interaction ou un comportement paraît abusif, sans transformer le signalement en sanction automatique.

## Acteurs et préconditions

- Membre connecté qui peut atteindre la cible ou un point de signalement autorisé.
- Personne potentiellement mise en cause ; équipe habilitée chargée de traiter les signalements.
- Aucun parcours de signalement n’a été confirmé par les maquettes existantes.

## Exigences fonctionnelles

- **EF-29.1** — **Proposition MVP :** Réunir au minimum les signalements de publication, commentaire et compte. Le choix des autres cibles (groupe, conversation, message privé) est un arbitrage ; ne pas afficher de commande qui ne conduit pas à un traitement prévu.
- **EF-29.2** — **Proposition MVP :** Avant l’envoi, afficher le type d’objet visé et demander un motif. Si un commentaire est proposé, indiquer à quoi il sert. L’abandon avant envoi ne crée pas de dossier.
- **EF-29.3** — **Proposition MVP :** Après un envoi reconnu, afficher un accusé compréhensible ; la répétition de la même action ou le réessai après une réponse incertaine ne doit pas faire croire à plusieurs dossiers correspondant à une seule soumission.
- **EF-29.4** — **Proposition MVP :** Ne pas révéler l’identité du déclarant à la personne signalée dans l’interface standard. Le signalement seul ne masque pas publiquement la cible ni n’informe ses autres lecteurs.
- **EF-29.5** — **Proposition après MVP :** Proposer au déclarant un suivi ou une notification de mise à jour dont le contenu ne révèle pas la situation privée ou les sanctions précises concernant d’autres comptes.
- **EF-29.6** — **Confirmé.** Les dossiers relèvent d’une modération humaine. Le responsable retire des contenus dans son groupe ; l’équipe NodeFriends traite le hors-groupe et le grave. Le recours ne révèle pas le signalant.

## Parcours principaux

1. Sur une publication accessible, le membre ouvre « Signaler », vérifie qu’il s’agit de la publication et non de son auteur, choisit un motif et reçoit confirmation.
2. Le membre quitte le formulaire avant envoi. En cas d’incertitude après une tentative d’envoi, il reçoit un état distinct d’un succès confirmé.
3. Une cible disparaît entre l’ouverture du formulaire et la validation ; le résultat indique si le signalement a pu être reçu sans réafficher le contenu disparu.

## États et cas limites

| État proposé | Déclencheur | Effet attendu |
| --- | --- | --- |
| Ouvert, non envoyé | Annuler | Aucun signalement créé |
| Ouvert, non envoyé | Confirmer avec un motif autorisé | Accusé après réception reconnue |
| Envoi incertain | Réessayer | Pas de nouvelle confirmation trompeuse pour la même tentative |
| Objet indisponible | Confirmer | Résultat neutre ; prise en charge d’un dossier sans objet actif à décider |
| Reçu | Traitement autorisé | Pas de changement public sans décision distincte |

## Critères d’acceptation

- [ ] **CA-29.1** (EF-29.1) — **Étant donné** que un membre consulte une publication signalable, **quand** il ouvre le formulaire depuis ce post, **alors** la cible indiquée est le post et non le compte.
- [ ] **CA-29.2** (EF-29.2) — **Étant donné** que un formulaire est ouvert sans motif, **quand** le membre essaie de l’envoyer, **alors** il obtient une aide et aucun dossier confirmé.
- [ ] **CA-29.3** (EF-29.2) — **Étant donné** que un motif a été renseigné, **quand** le membre annule avant envoi, **alors** aucun accusé de réception n’apparaît.
- [ ] **CA-29.4** (EF-29.3) — **Étant donné** que la soumission a été reconnue puis retentée, **quand** le même acte est rejoué, **alors** l’interface ne présente pas deux signalements distincts comme s’ils avaient été voulus.
- [ ] **CA-29.5** (EF-29.4) — **Étant donné** que un dossier vient d’être reçu sans décision, **quand** la personne signalée consulte le contenu, **alors** elle n’apprend pas qui l’a signalée et l’état visible ne change pas par le seul signalement.

## Points à valider

- Bloqué par arbitrage : types de cibles, motifs, catégories urgentes, choix et consentement liés aux messages privés, suivi et contenu des accusés.
- Bloqué par arbitrage : informations accessibles aux personnes traitant les dossiers et circonstances dans lesquelles un extrait peut être conservé.

## Références

- [Sommaire des spécifications](README.md)
- [Modération et recours](spec-30-moderation-et-recours.md)
- [Détail d’une publication](spec-05-detail-publication.md)
- [Confidentialité](spec-12-parametres-confidentialite.md)
- [ADR-018 — Groupes et modération](../adrs/adr-018-groupes-et-moderation.md)
