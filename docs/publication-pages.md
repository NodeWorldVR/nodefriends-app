# Publication de la documentation

Le workflow **Build and Deploy Docs with Mermaid** construit le dossier `docs/` avec Ruby 3.1 et Jekyll à chaque push sur `implementation/nodefriends`. Il publie la documentation, pas l’application ni sa démo. Le Kanban est extrait du README racine pendant le build, sans liste de tickets dupliquée.

## Configuration du dépôt

1. Dans **Settings → Pages → Build and deployment**, sélectionner **GitHub Actions** comme source.
2. Dans **Settings → Environments → github-pages**, si les règles limitent les déploiements, autoriser `implementation/nodefriends`. Il n’est pas nécessaire d’autoriser toutes les branches.
3. Vérifier le résultat dans **Actions → Build and Deploy Docs with Mermaid**. Ouvrir le lien donné par le job `deploy`.

## Prévisualisation locale

Depuis la racine du dépôt, avec Ruby 3.1 et Bundler :

```sh
bundle install
ruby scripts/docs-kanban.rb
bundle exec jekyll serve --source docs --destination _site --baseurl /nodefriends-app
```

Ouvrir `http://localhost:4000/nodefriends-app/`. Le site charge Mermaid au besoin depuis jsDelivr. Si la connexion au CDN est indisponible, le texte du diagramme reste lisible.
