# SPEC-35 — Composition du fil et cohérence des vues

**Statut :** Dossier fonctionnel ; seuls les éléments marqués « Confirmé » sont validés.

## Objectif

Définir les sources et l’ordre de lancement dans les trois modes, puis les garde-fous de la mise en avant ultérieure.

## Acteurs et préconditions

Membre connecté ; auteur d’un post ; lecteur qui a perdu l’accès à une publication.

## Exigences fonctionnelles

- **EF-35.1** — **Confirmé.** Classique, Galerie et Shorts sont trois entrées du Fil d’actualité. Galerie est une mosaïque ; Shorts est un lecteur vertical plein écran.
- **EF-35.2** — **Confirmé.** Les trois modes appliquent les mêmes droits et restrictions, sans élargir l’audience. L’éligibilité par format reste distincte de la sélection des sources.
- **EF-35.3** — **Confirmé pour la Galerie.** Classique peut afficher un post texte seul. En Galerie, une seule tuile par publication admissible, représentant son premier média dans l’ordre choisi par l’auteur. Les Shorts restent dans leur onglet.
- **EF-35.4** — **Confirmé.** Au lancement, le fil du plus récent au plus ancien contient les posts du membre, de ses amis, des comptes dont l’abonnement est accepté et des groupes rejoints, selon ses droits. Les comptes suivis ne deviennent pas amis et leurs publications Amis restent protégées. Les trois modes partagent ces sources. Une publication de groupe n’entre dans le fil que des adhérents qui ont encore le droit de la lire. Un post Public hors réseau est lisible par lien sans être automatiquement injecté dans le fil.
- **EF-35.5** — **Confirmé.** Après collecte de données suffisantes, prévoir une mise en avant selon les contenus déjà regardés et les centres d’intérêt. Aucun post précédemment éligible ne disparaît à cause de cette mise en avant.
- **EF-35.6** — **Confirmé.** L’opt-in du réglage IA, lorsqu’il est disponible, affine localement cette même mise en avant dans Classique, Galerie et Shorts, sans mode distinct ni repli cloud. L’IA ne filtre pas les contenus, ne change pas les droits et n’est pas nécessaire au fil.

- **EF-35.7** — **Confirmé.** Le partage transmet le lien de la publication d’origine, par copie ou via le menu natif si disponible. Un membre peut aussi repartager dans Classique tel quel ou avec un texte. Le repartage est visible de son auteur et de ses amis seulement s’ils ont déjà le droit de consulter l’original ; si ce droit disparaît, le repartage entier disparaît de leur fil. Le lien et le repartage n’élargissent jamais l’audience d’origine. Les modes Galerie et Shorts ne créent pas un deuxième exemplaire des médias repartagés.

- **EF-35.8** — **Confirmé.** Dans Classique et Galerie, le bouton « Nouvelles publications » signale l’arrivée de nouveaux contenus accessibles et éligibles dans le mode courant. La détection ne recharge pas le fil et ne déplace pas la page. Le clic rafraîchit le mode courant avec les droits alors en vigueur. Shorts est inchangé.

- **EF-35.9** — **Confirmé.** Après avoir ouvert un post depuis Classique, « Retour au fil » reprend la page et la position précédentes dans le même onglet et avec le même compte. L’ouverture directe ou partagée n’a pas cette provenance. Les droits sont recalculés au retour.

- **EF-35.10** — **Confirmé.** Si le fil ne peut pas se charger, « Fil indisponible » propose « Réessayer » dans le mode et la page courants. La panne ne montre pas de publications anciennes, ne ressemble pas à un fil vide et ne vaut pas déconnexion. Shorts conserve sa sortie.

Le réglage IA n’apparaît pas au lancement. Il apparaît quand l’affinage local de la mise en avant est prêt dans Classique, Galerie et Shorts.

## Parcours principaux

1. Ouvrir Classique, Galerie et Shorts : comparer les sources autorisées, les formats éligibles et l’ordre du plus récent au plus ancien au lancement.
2. Ouvrir un post Public hors réseau par lien ; il reste lisible par le lien sans insertion automatique dans le fil.
3. Après le lancement éventuel de la recommandation, comparer pour chaque mode les contenus éligibles avant et après mise en avant, puis avec ou sans l’opt-in local sur un appareil compatible.


## États et cas limites

- Classique peut afficher un post texte seul ; Galerie exige un média éligible et Shorts une vidéo éligible dans cette famille. Une absence dans une vue liée à son format ou à ses droits n’est pas un filtrage par recommandation.
- Un post Public hors réseau reste accessible par lien, mais absent du fil chronologique par défaut.
- Une fois la mise en avant disponible, si l’opt-in est absent, si l’appareil n’est pas compatible ou si le modèle local n’est pas prêt, aucun affinage IA ne s’applique ; le fil reste utilisable, sans service IA distant.
- Distinguer chargement, fil vide et erreur (présentation proposée).


## Critères d’acceptation

- [ ] **CA-35.1** — Quand un membre ouvre Classique puis Galerie, alors chaque onglet montre sa représentation sans créer un sous-onglet supplémentaire.
- [x] **CA-35.2** — Étant donné un post texte seul visible, quand le membre ouvre la Galerie, alors aucune tuile n’est présentée pour ce post.
- [x] **CA-35.3** — Étant donné un post avec plusieurs médias, quand la Galerie s’affiche, alors il n’y a qu’une tuile pour ce post, représentant le premier média dans l’ordre de publication ; cette tuile ouvre le détail du bon post.
- [x] **CA-35.4** — Étant donné un post devenu privé pour le lecteur, quand il recharge Classique, Galerie ou Shorts, alors il n’y figure plus. La perte d’adhésion à un groupe privé et le refus par lien direct sont vérifiés en [recette locale](../../tests/e2e-db/follows.spec.ts).
- [x] **CA-35.5** — Une panne simulée du service Amis affiche un avertissement propre à la source. Une panne empêchant le chargement du fil affiche « Fil indisponible » (503), sans publications ni faux état vide. « Réessayer » restaure le mode courant dès que le service répond. [Recette locale](../../tests/e2e-db/follows.spec.ts).
- [ ] **CA-35.6** — Étant donné des contenus autorisés de dates connues venant du membre, d’un ami, d’un abonnement accepté, d’un groupe rejoint et d’un auteur public hors réseau, quand les trois modes MVP sont ouverts, alors seuls les contenus éligibles des quatre premières sources apparaissent et chacun suit l’ordre décroissant des dates.
- [ ] **CA-35.7** — Étant donné une mise en avant activée après le lancement, quand les données sont suffisantes, quand on compare pour chacun des trois modes les résultats complets avec et sans l’affinage IA local, alors aucun contenu éligible à ce mode n’est retiré, aucune audience n’est élargie et aucun mode IA supplémentaire n’apparaît ; seul l’ordre de mise en avant peut varier.

- [x] **CA-35.8** — Le bouton annonce une nouveauté éligible sans changer la lecture ; seul le clic recharge le même mode. Un texte seul ne déclenche pas la Galerie et une perte d’accès avant le clic ne laisse pas apparaître la publication. [Recette locale](../../tests/e2e-db/follows.spec.ts).

- [x] **CA-35.9** — Sur ordinateur et mobile, un post ouvert depuis Classique permet de revenir à la position et à la page d’origine. Un rechargement du détail dans l’onglet d’origine conserve ce retour ; un lien direct ne l’imite pas. [Recette locale](../../tests/e2e-db/follows.spec.ts).

## Points à valider

- Seuil/durée nécessaires, signaux, présentation exacte de la mise en avant et éventuelles préférences ; aucun déploiement de recommandation au lancement.
- Reprise de position dans les autres parcours non couverts par le retour depuis un post de Classique.


## Références

- [Sommaire des spécifications](README.md)
- [SPEC-03 : fil actualite](spec-03-fil-actualite.md)
- [SPEC-05 : detail publication](spec-05-detail-publication.md)
- [SPEC-20 : droits et audiences](spec-20-droits-et-audiences.md)
- [SPEC-36 : shorts lecture et publication](spec-36-shorts-lecture-et-publication.md)
- [ADR-016 — Fil et recommandations](../adrs/adr-016-fil-et-recommandations.md)
