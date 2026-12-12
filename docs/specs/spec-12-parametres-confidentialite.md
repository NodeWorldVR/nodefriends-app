# SPEC-12 — Paramètres : Confidentialité

**Statut :** Référence des maquettes validées. Les compléments de comportement sont détaillés et qualifiés dans les fiches liées ; les critères ne sont pas des tests exécutés.

## Objectif

Gérer qui peut voir le profil et interagir avec le membre.

## Acteurs et préconditions

- Membre connecté.

## Exigences fonctionnelles

- **EF-12.1** — La page distingue visibilité du profil, audience par défaut des publications, demandes d’amis, nouveaux messages et comptes bloqués.
- **EF-12.2** — « Amis » est la valeur initiale. Un membre peut enregistrer « Amis » ou « Public » dans Confidentialité pour ses nouvelles publications personnelles. Il garde le dernier mot pour chaque publication. Ce réglage n’affecte ni les brouillons enregistrés, ni les publications existantes, ni la visibilité des groupes. Le mini-profil visible hors connexion se limite à nom affiché, pseudo et avatar.
- **Visibilité des détails du profil.** « Mes amis » est la valeur initiale. « Moi uniquement » masque la couverture, la bio, la ville, les centres d’intérêt et la date d’inscription à tous les autres membres. Le mini-profil et les audiences des publications sont inchangés. Le titulaire garde son accès.
- **EF-12.3** — **Confirmé.** Le blocage entre comptes connectés suit SPEC-21. La section Règles de contact explique les demandes d’amis et les nouveaux messages selon les règles de NodeWorld VR et de Messenger. Elle propose un lien vers Amis et un lien vers Messagerie, sans formulaire ni règle propre à NodeFriends.

Le blocage est partagé avec NodeWorld VR et Messenger via l’API officielle de NodeWorld. Le membre peut bloquer depuis Amis, une conversation ou une publication connectée. Avant confirmation, NodeFriends annonce les effets sur les trois services. Les demandes d’amis déjà enregistrées chez NodeWorld sont retirées avec l’amitié. Le déblocage s’effectue dans **Paramètres → Confidentialité → Comptes bloqués**, sans restaurer l’amitié. Aucune seconde liste locale n’est créée. Le réglage d’audience est indépendant du blocage et ne modifie aucun droit de contact.

## Interface et vérification

Remplacer le sélecteur de messages par une explication des droits Messenger et un accès aux comptes bloqués. Distinguer le mini-profil public du profil complet. Présenter Amis comme valeur initiale, puis reprendre la préférence enregistrée pour chaque nouveau post personnel et permettre de la modifier pour ce post.

**Contrôle complémentaire · EF-12.3 · CA-12.2** — Comparer l’information affichée pour un ami, un inconnu, un ancien ami avec fil accepté et un compte bloqué. Aucun sélecteur local ne promet de filtrer les demandes.

[Maquette de travail](../maquettes/parcours.html#confidentialite) · [T-12.01](../taches/t-12-01-presenter-les-options-de-visibilite-et-les-regles-de-contact.md) · [CT-12.2](../qualite/cas-de-test/ct-12-parametres-confidentialite.md#ct-12-2) · [E2E-11](../qualite/e2e/e2e-11.md)

## Parcours principaux

1. Le membre ouvre la rubrique, consulte ses choix puis modifie le réglage voulu. Il peut aussi lire les règles de contact, rejoindre Amis ou Messagerie et gérer ses comptes bloqués.

## États et cas limites

- En cas de valeur invalide ou d’échec de l’enregistrement, la page affiche une erreur et ne confirme pas la modification.

## Critères d’acceptation

- [x] **CA-12.1** — L’audience choisie pour un post ne modifie pas automatiquement la préférence par défaut.
- [ ] **CA-12.2** — Les contrôles de visibilité s’appliquent aussi lorsque quelqu’un tente d’accéder à un contenu par lien direct. Pour les détails du profil, le lien direct À propos et le fichier de couverture sont recettés dans [E2E-29](../qualite/e2e/e2e-29.md). Les explications sur les contacts correspondent aux droits Messenger, y compris après blocage.

## Points à valider

- Aucun filtre de contact supplémentaire ni changement des droits partagés dans ce lot. Aucune nouvelle audience de publication n’est introduite.


## Références

- [Sommaire des spécifications](README.md)
- [Paramètres Confidentialité](../maquettes/NodeFriends-parametres-confidentialite.webp)
- [Complément : SPEC-20 · Droits et audiences des contenus](spec-20-droits-et-audiences.md)
- [Complément : SPEC-21 · Blocage et masquage](spec-21-blocage-et-masquage.md)
- [Complément : SPEC-39 — Liens directs, états d’accès et navigation](spec-39-liens-et-perte-acces.md)
- [ADR-015 — Publication et visibilité](../adrs/adr-015-publication-et-visibilite.md)
- [ADR-017 — Messagerie partagée et blocage](../adrs/adr-017-messagerie-partagee-et-blocage.md)
