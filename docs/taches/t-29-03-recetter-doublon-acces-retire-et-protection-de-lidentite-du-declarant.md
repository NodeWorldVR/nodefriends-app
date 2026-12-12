# T-29.03 — Recetter doublon, accès retiré et protection de l’identité du déclarant

- **Fonctionnalité :** [F-29 · Signalements](../fonctionnalites/f-29-signalements.md)
- **Type :** Recette
- **Lot indicatif :** Bêta fermée puis MVP public proposé
- **État :** Recette locale effectuée pour les dossiers NodeFriends
- **Références :** [SPEC-29 · Signalements](../specs/spec-29-signalements.md) · [Sommaire des tâches](README.md)

## Objectif

Recetter doublon, accès retiré et protection de l’identité du déclarant.

## Périmètre et travail

- **EF-29.3** — **Proposition MVP :** Après un envoi reconnu, afficher un accusé compréhensible ; la répétition de la même action ou le réessai après une réponse incertaine ne doit pas faire croire à plusieurs dossiers correspondant à une seule soumission.
- **EF-29.4** — **Proposition MVP :** Ne pas révéler l’identité du déclarant à la personne signalée dans l’interface standard. Le signalement seul ne masque pas publiquement la cible ni n’informe ses autres lecteurs.
- **EF-29.5** — **Proposition après MVP :** Proposer au déclarant un suivi ou une notification de mise à jour dont le contenu ne révèle pas la situation privée ou les sanctions précises concernant d’autres comptes.

- Décision appliquée : Protéger l’identité de la personne qui signale pendant la décision et le recours, pas seulement à la création du signalement.

## Dépendances et décisions

- [ADR-018](../adrs/adr-018-groupes-et-moderation.md)

- [T-29.01 · Proposer le signalement depuis les surfaces retenues](./t-29-01-proposer-le-signalement-depuis-les-surfaces-retenues.md)
- [T-29.02 · Collecter un motif et confirmer la prise en compte sans fuite](./t-29-02-collecter-un-motif-et-confirmer-la-prise-en-compte-sans-fuite.md)
- [F-16 · Inscription et accès](../fonctionnalites/f-16-inscription-et-acces.md)
- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-29.3** — **Étant donné** que un motif a été renseigné, **quand** le membre annule avant envoi, **alors** aucun accusé de réception n’apparaît.
- [x] **CA-29.4** — **Étant donné** que la soumission a été reconnue puis retentée, **quand** le même acte est rejoué, **alors** l’interface ne présente pas deux signalements distincts comme s’ils avaient été voulus.
- [x] **CA-29.5** — **Étant donné** que un dossier vient d’être reçu sans décision, **quand** la personne signalée consulte le contenu, **alors** elle n’apprend pas qui l’a signalée et l’état visible ne change pas par le seul signalement.

- [x] **Recette de l’arbitrage** — La personne concernée ouvre le recours : aucune identité du signalant ne lui est révélée.

Le test E2E retire aussi l’accès entre l’ouverture du formulaire et l’envoi : le dossier n’est pas créé, sans réaffichage du contenu perdu. Les E2E utilisent PostgreSQL local et NodeWorld simulé.

## Livrable attendu

Consigner les scénarios exécutés, les résultats observés et tout écart ; ne pas fermer une exigence proposée sans validation du comportement.
