# T-36.02 — Intégrer le lecteur vertical avec une sortie explicite

- **Fonctionnalité :** [F-36 · Shorts : lecture, éligibilité et retour](../fonctionnalites/f-36-shorts-lecture-et-publication.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** MVP public proposé ; lot à confirmer
- **État :** Terminé pour le lecteur et ses sources actuelles ; recette locale
- **Références :** [SPEC-36 · Shorts : lecture, éligibilité et retour](../specs/spec-36-shorts-lecture-et-publication.md) · [Sommaire des tâches](README.md)

## Objectif

Intégrer le lecteur vertical avec une sortie explicite.

## Périmètre et travail

- [Interface et vérification · EF-36.1 · CA-36.1](../specs/spec-36-shorts-lecture-et-publication.md#interface-et-vérification)

- **EF-36.1** — **Confirmé.** Shorts ouvre une vue plein écran, vidéo verticale, défilement vertical et un seul Short au premier plan. La navigation globale ne reste pas visible dans le lecteur.
- **EF-36.3** — **Confirmé.** En fermant le lecteur, retrouver Classique ou Galerie à la position d’origine. Depuis un lien direct vers Shorts, revenir à Classique. Des commandes permettent d’avancer ou de reculer sans geste tactile ; seul le Short au premier plan peut jouer.

- **EF-36.6** — **Confirmé.** La lecture automatique des Shorts démarre vidéo et son par défaut. Un seul réglage dans Paramètres → Compte la désactive pour les deux. Si le navigateur refuse le démarrage avec le son, démarrer en muet et afficher une notification expliquant le blocage.

## Dépendances et décisions

- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-23 · Médias et accessibilité](../fonctionnalites/f-23-medias-et-accessibilite.md)
- [A-05 · Quel périmètre média pour le premier lancement ?](./t-00-05-faire-valider-a-05-quel-perimetre-media-pour-le-premier-lancement.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-36.1** — Quand le membre ouvre Shorts, alors le lecteur est immersif et ne contient pas la barre de navigation globale.
- [x] **CA-36.2** — Quand le membre avance verticalement, alors un seul Short est au premier plan, sans chevauchement audio (proposition pour l’audio).
- [x] **CA-36.3** — Quand le membre quitte le lecteur, alors il revient à l’onglet et à la position d’origine ; si Shorts a été ouvert par lien direct, il revient à Classique.

- [x] **CA-36.7** — Vérifier dans le lecteur démarrage sonore, repli muet signalé et lecture manuelle si le réglage est désactivé.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
