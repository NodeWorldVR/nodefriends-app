# T-36.02 — Intégrer le lecteur vertical avec une sortie explicite

- **Fonctionnalité :** [F-36 · Shorts : lecture, éligibilité et retour](../fonctionnalites/f-36-shorts-lecture-et-publication.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** MVP public proposé ; lot à confirmer
- **État :** À préparer ; effets finaux à confirmer via les arbitrages liés
- **Références :** [SPEC-36 · Shorts : lecture, éligibilité et retour](../specs/spec-36-shorts-lecture-et-publication.md) · [Sommaire des tâches](README.md)

## Objectif

Intégrer le lecteur vertical avec une sortie explicite.

## Périmètre et travail

- **EF-36.1** — **Confirmé.** Shorts ouvre une vue plein écran, vidéo verticale, défilement vertical et un seul Short au premier plan. La navigation globale ne reste pas visible dans le lecteur.
- **EF-36.3** — **Proposition MVP.** Prévoir une sortie visible et une commande alternative au geste vertical. Quand le lecteur change de vidéo ou quitte la vue, seul le contenu au premier plan peut jouer.

## Dépendances et décisions

- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-23 · Médias et accessibilité](../fonctionnalites/f-23-medias-et-accessibilite.md)
- [A-05 · Quel périmètre média pour le premier lancement ?](./t-00-05-faire-valider-a-05-quel-perimetre-media-pour-le-premier-lancement.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-36.1** — Quand le membre ouvre Shorts, alors le lecteur est immersif et ne contient pas la barre de navigation globale.
- [ ] **CA-36.2** — Quand le membre avance verticalement, alors un seul Short est au premier plan, sans chevauchement audio (proposition pour l’audio).
- [ ] **CA-36.3** — Quand le membre quitte le lecteur, alors il retrouve le Fil d’actualité ; la destination exacte et la position restent à préciser.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
