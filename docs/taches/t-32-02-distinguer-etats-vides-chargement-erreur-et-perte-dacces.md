# T-32.02 — Distinguer états vides, chargement, erreur et perte d’accès

- **Fonctionnalité :** [F-32 · Accessibilité et états transversaux](../fonctionnalites/f-32-accessibilite-et-etats-transversaux.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** Transverse dès la bêta
- **État :** À faire, dans le périmètre et le lot retenus
- **Références :** [SPEC-32 · Accessibilité et états transversaux](../specs/spec-32-accessibilite-et-etats-transversaux.md) · [Sommaire des tâches](README.md)

## Objectif

Distinguer états vides, chargement, erreur et perte d’accès.

## Périmètre et travail

- **EF-32.3** — **Proposition MVP :** Pour changer l’ordre du média ou parcourir un carrousel, offrir une action équivalente à un geste précis, utilisable au clavier et sans glisser-déposer. Entrer dans Shorts n’enferme pas l’utilisateur dans le lecteur.
- **EF-32.4** — **Proposition MVP :** Distinguer chargement, état vide, erreur et accès restreint. Prévoir un retour ou un réessai lorsque l’action le permet, sans masquer l’échec par un faux succès.
- **EF-32.6** — **Proposition MVP :** Une augmentation de taille du texte ou une réduction des animations ne fait pas disparaître les commandes essentielles. Les médias et les contrôles ne doivent pas empêcher un retour ou la lecture du reste de l’écran.

## Dépendances et décisions

- [F-02 · Navigation connectée](../fonctionnalites/f-02-navigation.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-32.3** — **Étant donné** que Shorts occupe l’écran, **quand** le membre cherche à revenir au fil, **alors** il dispose d’une commande de sortie atteignable sans geste seul.
- [ ] **CA-32.4** — **Étant donné** que le chargement échoue, **quand** la page finit de charger, **alors** une erreur est annoncée, pas un état « Aucun contenu ».
- [ ] **CA-32.6** — **Étant donné** que la taille du texte est augmentée dans Apparence, **quand** un membre ouvre le compositeur mobile, **alors** « Publier » et « Enregistrer le brouillon » restent identifiables et utilisables.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
