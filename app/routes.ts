import { index, route, type RouteConfig } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("bibliotheque-medias", "routes/media-library.tsx"),
  route("bibliotheque-medias/import-audio-video", "routes/media-library-av.ts"),
  route("bibliotheque-medias/:id", "routes/media-library-file.ts"),
  route("publications/creer", "routes/publication-create.tsx"),
  route("publications/:id/media/:position", "routes/publication-photo-file.ts"),
  route("publications/:id/enregistrer", "routes/publication-save.ts"),
  route("publications/:id/reaction", "routes/publication-reaction.ts"),
  route("publications/:id/repartages", "routes/publication-repost.ts"),
  route("publications/:id/commentaires", "routes/publication-comments.ts"),
  route("publications/:id", "routes/publication-preview.tsx"),
  route("auth/start", "routes/auth-start.ts"),
  route("auth/logout", "routes/auth-logout.ts"),
  route("enregistres", "routes/saved-publications.tsx"),
  route("fil", "routes/feed.tsx"),
  route("parametres/compte", "routes/account-settings.tsx"),
  route("amis", "routes/friends.tsx"),
  route("*", "routes/oidc-callback.ts"),
] satisfies RouteConfig;
