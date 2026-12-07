# T-35.01 — Décider les sources et l’éligibilité par mode du fil

- **Fonctionnalité :** [F-35 · Composition du fil et cohérence des vues](../fonctionnalites/f-35-composition-du-fil.md)
- **Type :** Cadrage fonctionnel
- **Lot indicatif :** Bêta puis MVP public proposé
- **État :** À cadrer ; ne vaut pas autorisation de trancher
- **Références :** [SPEC-35 · Composition du fil et cohérence des vues](../specs/spec-35-composition-du-fil.md) · [Sommaire des tâches](README.md)

## Objectif

Décider les sources et l’éligibilité par mode du fil.

## Périmètre et travail

- **EF-35.1** — **Confirmé.** Classique, Galerie et Shorts sont trois entrées du Fil d’actualité. Galerie est une mosaïque ; Shorts est un lecteur vertical plein écran.
- **EF-35.4** — **Bloqué par arbitrage.** Définir les sources et leur priorité : amis uniquement, groupes rejoints, contenus publics recommandés, abonnements si retenus. Aucun algorithme ni ordre n’est acté.

## Dépendances et décisions

- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-23 · Médias et accessibilité](../fonctionnalites/f-23-medias-et-accessibilite.md)
- [A-04 · D’où viennent les publications du premier fil ?](./t-00-04-faire-valider-a-04-dou-viennent-les-publications-du-premier-fil.md)
- [A-05 · Quel périmètre média pour le premier lancement ?](./t-00-05-faire-valider-a-05-quel-perimetre-media-pour-le-premier-lancement.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-35.1** — Quand un membre ouvre Classique puis Galerie, alors chaque onglet montre sa représentation sans créer un sous-onglet supplémentaire.
- [ ] **CA-35.2** — Étant donné un post texte seul visible, quand le membre ouvre la Galerie, alors aucune tuile sans média n’est présentée pour ce post (proposition).

## Livrable attendu

Obtenir une règle produit écrite avec son périmètre, ou documenter le blocage. Mettre à jour les exigences concernées sans convertir une proposition en décision.
