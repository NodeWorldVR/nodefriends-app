# T-35.01 — Décider les sources et l’éligibilité par mode du fil

- **Fonctionnalité :** [F-35 · Composition du fil et cohérence des vues](../fonctionnalites/f-35-composition-du-fil.md)
- **Type :** Cadrage fonctionnel
- **Lot indicatif :** Bêta puis MVP public proposé
- **État :** Sources et ordre du Fil recettés localement
- **Références :** [SPEC-35 · Composition du fil et cohérence des vues](../specs/spec-35-composition-du-fil.md) · [Sommaire des tâches](README.md)

## Objectif

Décider les sources et l’éligibilité par mode du fil.

## Périmètre et travail

- **EF-35.1** — **Confirmé.** Classique, Galerie et Shorts sont trois entrées du Fil d’actualité. Galerie est une mosaïque ; Shorts est un lecteur vertical plein écran.
- **EF-35.4** — Voir le périmètre confirmé et les points ouverts dans l’ADR lié.

- Décision appliquée : Conserver les sources validées (moi, amis, groupes rejoints) dans les trois modes selon formats et droits, classées du plus récent au plus ancien.

## Dépendances et décisions

- [ADR-016](../adrs/adr-016-fil-et-recommandations.md)

- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-23 · Médias et accessibilité](../fonctionnalites/f-23-medias-et-accessibilite.md)
- [A-04 · D’où viennent les publications du premier fil ?](./t-00-04-faire-valider-a-04-dou-viennent-les-publications-du-premier-fil.md)
- [A-05 · Quel périmètre média pour le premier lancement ?](./t-00-05-faire-valider-a-05-quel-perimetre-media-pour-le-premier-lancement.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-35.1** — Quand un membre ouvre Classique puis Galerie, alors chaque onglet montre sa représentation sans créer un sous-onglet supplémentaire.
- [x] **CA-35.2** — Étant donné un post texte seul visible, quand le membre ouvre la Galerie, alors aucune tuile sans média n’est présentée pour ce post (proposition).

- [ ] **Recette de l’arbitrage** — Un post Public hors réseau est lisible sur lien mais absent des trois fils pouvant l’accepter par format.

**Périmètre de la preuve.** Le Fil chronologique ajoute les publications de l’auteur, des amis confirmés et des groupes rejoints, ainsi que celles d’abonnements acceptés sous réserve de leurs droits (Public personnel hors amitié). Un post hors réseau ne rejoint pas le Fil parce qu’il est Public. La Galerie exclut le texte seul et Shorts n’affiche que le format vertical éligible. Voir T-35.02 et T-40.03.

## Livrable attendu

Obtenir une règle produit écrite avec son périmètre, ou documenter le blocage. Mettre à jour les exigences concernées sans convertir une proposition en décision.
