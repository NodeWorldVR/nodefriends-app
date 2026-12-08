import { ArrowLeft, Globe, UserRound } from "lucide-react";
import { createNodeFriendsDb } from "../sessions/prisma.server";
import { nodeWorldAccountLinks } from "../nodeworld-account";
import { previewDatabaseUrl, previewImageKey, publicationTime } from "../publication-preview-model";
import lisbonPreview from "../assets/lisbonne-tram-apercu.webp";
import type { Route } from "./+types/publication-preview";
import "./publication-preview.css";

let db: ReturnType<typeof createNodeFriendsDb> | undefined;
type PreviewPost = { id: string; body: string; authorId: string | null; createdAt: Date; imageKey: string | null };
export async function loader({ params }: Route.LoaderArgs) {
  const databaseUrl = previewDatabaseUrl(process.env.NODEFRIENDS_PREVIEW_DATABASE_URL);
  if (!databaseUrl) throw new Response("Publication introuvable", { status: 404 });
  db ??= createNodeFriendsDb(databaseUrl);
  const [row] = await db.$queryRaw<PreviewPost[]>`
    SELECT id, body, author_id AS "authorId", created_at AS "createdAt", image_key AS "imageKey"
    FROM preview_publication WHERE id = ${params.id} AND audience = 'PUBLIC'
  `;
  if (!row) throw new Response("Publication introuvable", { status: 404 });
  const createdAt = row.createdAt.toISOString();
  return {
    body: row.body,
    anonymous: row.authorId === null,
    createdAt,
    timeLabel: publicationTime(createdAt, Date.now()),
    imageKey: previewImageKey(row.imageKey),
  };
}

export function meta(_: Route.MetaArgs) {
  return [
    { title: "Publication publique · NodeFriends" },
    { name: "robots", content: "noindex, nofollow" },
  ];
}

export default function PublicationPreview({ loaderData }: Route.ComponentProps) {
  const hasImage = loaderData.imageKey === "lisbonne";
  return (
    <div className="public-page post-preview-page">
      <header className="topbar">
        <a className="brand" href="/" aria-label="NodeFriends, accueil">
          <svg viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true">
            <path d="M8 23 14 9m4 0 6 13M12 25l9-1" />
            <circle cx="16" cy="6" r="3.3" /><circle cx="8" cy="25" r="3.3" /><circle cx="25" cy="24" r="3.3" />
          </svg>
          <span>NodeFriends</span>
        </a>
        <nav className="publication-account" aria-label="Compte">
          <a className="button button-outline" href={nodeWorldAccountLinks.signIn}>Connexion</a>
          <a className="button button-primary" href={nodeWorldAccountLinks.signUp}>Créer un compte</a>
        </nav>
      </header>
      <main className="post-view">
        <a className="back-link" href="/"><ArrowLeft size={17} aria-hidden="true" /> Retour à l’accueil</a>
        <h1>Publication</h1>
        <article className={hasImage ? "public-post public-post-with-image" : "public-post"} aria-label="Publication publique de test">
          <div className="post-heading">
            <div className="post-avatar"><UserRound size={23} strokeWidth={1.7} aria-hidden="true" /></div>
            <div>
              <div className="post-author">{loaderData.anonymous ? "Anonyme" : "Membre"}</div>
              <div className="post-meta">
                <time dateTime={loaderData.createdAt}>{loaderData.timeLabel}</time>
                <span aria-hidden="true">·</span>
                <span className="post-audience"><Globe size={14} aria-hidden="true" /> Public</span>
              </div>
            </div>
          </div>
          {hasImage && (
            <img className="post-picture" src={lisbonPreview} alt="Un tram jaune dans une rue de Lisbonne au coucher du soleil" />
          )}
          <p className="post-body">{loaderData.body}</p>
        </article>
      </main>
    </div>
  );
}
