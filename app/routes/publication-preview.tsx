import { MessageCircle } from "lucide-react";
import { PostActionBar, PostHeading } from "../publications/post-chrome";
import { SecondaryActions } from "../member/visual-components";
import { useEffect } from "react";
import { observeViewedContent, useFeedPersonalizationScope } from "../feed/use-personalization";
import { TopicText } from "../search/topic-text";
import { SkipContent } from "../accessibility/skip-content";
import { publicationEditHref, publicationRemoveHref } from "../publications/lifecycle";
import { miniProfile } from "../profiles/public-profile.server";
import { publicProfileHref } from "../profiles/public-profile";
import { ownProfilePath } from "../profiles/own-profile";
import { blockHref } from "../privacy/blocks";
import { ArrowLeft, Globe, UserRound, UsersRound } from "lucide-react";
import { useSyncExternalStore } from "react";
import { data, Link, useLocation, useNavigate } from "react-router";
import { reportHref } from "../moderation/reports";
import { galleryReturnHref, hasClassicOrigin } from "../feed/modes";
import { MemberNavigation } from "../member/navigation";
import { canWriteComment } from "../publications/comments";
import { readComments } from "../publications/comments.server";
import { PublicationComments } from "../publications/comments-view";
import { SaveButton } from "../publications/save-button";
import { savedIds } from "../publications/saved.server";
import { ShareActions } from "../publications/share-actions";
import { ReactionPicker } from "../publications/reaction-picker";
import { emptyReactionSummary } from "../publications/reactions";
import { readReactionSummaries } from "../publications/reactions.server";
import { PublishedMediaCarousel } from "../publications/carousel";
import { presentedMedia } from "../publications/media";
import { audienceLabels, publicationId } from "../publications/audience";
import { readPersonalPublication } from "../publications/repository.server";
import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import { createNodeFriendsDb } from "../sessions/prisma.server";
import { nodeWorldAccountLinks } from "../nodeworld-account";
import { previewDatabaseUrl, previewImageKey, publicationSignInHref, publicationTime } from "../publication-preview-model";
import lisbonPreview from "../assets/lisbonne-tram-apercu.webp";
import type { Route } from "./+types/publication-preview";
import "./publication-preview.css";

let db: ReturnType<typeof createNodeFriendsDb> | undefined;
type PreviewPost = { id: string; body: string; authorId: string | null; createdAt: Date; imageKey: string | null };
const noStore = { "Cache-Control": "no-store" };

export function headers() { return noStore; }

export async function loader({ params, request }: Route.LoaderArgs) {
  const auth = configuredAuth() && getAuthRuntime();
  const signInHref = publicationSignInHref(params.id, Boolean(auth));
  let connected = false;
  let viewerId: string | null = null;
  const unavailable = (status: 404 | 503) => data({
    kind: "unavailable", connected, signInHref, temporary: status === 503, viewerId, publicationId: params.id,
  } as const, { status, headers: noStore });
  try {
    const session = auth ? await auth.readNodeWorldIdentity(request) : null;
    connected = Boolean(session);
    viewerId = session?.userId ?? null;
    if (publicationId.test(params.id)) {
      const post = await readPersonalPublication(params.id, session, auth ? auth.nodeWorldApi : undefined);
      if (!post) return unavailable(404);
      const { access, authorId, editedAt, ...visiblePost } = post;
      const profile = await miniProfile(authorId);
      const authorHref = session?.userId === authorId ? ownProfilePath
        : profile ? publicProfileHref(authorId) : null;
      const createdAt = post.createdAt.toISOString();
      const url = new URL(request.url);
      const comments = await readComments(params.id, url.searchParams, session, auth ? auth.nodeWorldApi : undefined, post.group?.readOnly, access);
      const [reaction, saved] = session ? await Promise.all([
        readReactionSummaries([params.id], session.userId).then(reactions => reactions.get(params.id) ?? emptyReactionSummary),
        savedIds(session.userId, [params.id]).then(ids => ids.has(params.id)),
      ]) : [null, false] as const;
      return data({
        kind: "personal", connected: Boolean(session), signInHref, ...visiblePost,
        authorHref, authorProfile: session && (access === "author" || access === "friend" || access === "other") ? profile : null, editedAt: editedAt?.toISOString() ?? null, canEditPublication: access === "author" && (!post.group || Boolean(post.group.role) && !post.group.readOnly),
        publicationId: params.id, reaction, saved, comments,
        reportAuthorId: session && (access === "friend" || access === "other") ? authorId : null,
        canManageComments: (!post.group || Boolean(post.group.role) && !post.group.readOnly) && access === "author",
        canWriteComment: !post.group?.readOnly && canWriteComment(post.commentPolicy, post.audience, access, post.group ? Boolean(post.group.role) : undefined),
        viewerId,
        createdAt, timeLabel: publicationTime(createdAt, Date.now()), imageKey: null,
        publishedMedia: post.publishedMedia.map(entry => presentedMedia(params.id, entry)),
      } as const, { headers: noStore });
    }
    const databaseUrl = previewDatabaseUrl(process.env.NODEFRIENDS_PREVIEW_DATABASE_URL);
    if (!databaseUrl) return unavailable(404);
    db ??= createNodeFriendsDb(databaseUrl);
    const [row] = await db.$queryRaw<PreviewPost[]>`
      SELECT id, body, author_id AS "authorId", created_at AS "createdAt", image_key AS "imageKey"
      FROM preview_publication WHERE id = ${params.id} AND audience = 'PUBLIC'
    `;
    if (!row) return unavailable(404);
    const createdAt = row.createdAt.toISOString();
    return {
      kind: "preview",
      connected: false,
      signInHref,
      body: row.body,
      author: row.authorId === null ? "Anonyme" : "Membre",
      audience: "PUBLIC",
      createdAt,
      timeLabel: publicationTime(createdAt, Date.now()),
      imageKey: previewImageKey(row.imageKey),
    } as const;
  } catch {
    return unavailable(503);
  }
}

export function meta(_: Route.MetaArgs) {
  return [
    { title: "Publication · NodeFriends" },
    { name: "robots", content: "noindex, nofollow" },
  ];
}

const historySubscribe = () => () => {};
const noGalleryOrigin = () => null;
const noClassicOrigin = () => false;

export default function PublicationPreview({ loaderData }: Route.ComponentProps) {
  const actor = useFeedPersonalizationScope();
  const viewed = loaderData.kind === "personal" && loaderData.viewerId === actor ? loaderData.publicationId : null;
  const viewedBody = loaderData.kind === "personal" ? loaderData.body : "";
  useEffect(() => { if (viewed) observeViewedContent(actor, viewed, viewedBody); }, [actor, viewed, viewedBody]);
  const available = loaderData.kind !== "unavailable";
  const items = loaderData.kind === "personal" ? loaderData.publishedMedia : [];
  const fixtureImage = available && loaderData.imageKey === "lisbonne";
  const hasImage = fixtureImage || items.length > 0;
  const { state } = useLocation();
  const navigate = useNavigate();
  // Le serveur ne connaît pas la provenance locale. Après hydratation, le routeur
  // fournit l’état de cette entrée d’historique, y compris après actualisation.
  const gallery = useSyncExternalStore(historySubscribe, () => loaderData.kind === "personal"
    ? galleryReturnHref(state, loaderData.publicationId, loaderData.viewerId) : null, noGalleryOrigin);
  const classic = useSyncExternalStore(historySubscribe, () => loaderData.kind !== "preview" &&
    hasClassicOrigin(state, loaderData.publicationId, loaderData.viewerId), noClassicOrigin);
  const group = loaderData.kind === "personal" ? loaderData.group : null;
  const article = (
    <main className="post-view" id="publication-contenu" tabIndex={-1}>
      <a className="back-link" href={gallery ?? (group && !classic ? "/groupes/" + group.id : loaderData.connected ? "/fil" : "/")}
        onClick={event => {
          if (!classic || event.defaultPrevented || event.button !== 0 ||
            event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          // Revient à l’entrée réellement visitée, avec sa pagination et sa position.
          void navigate(-1);
        }}>
        <ArrowLeft size={17} aria-hidden="true" /> {gallery ? "Retour à la Galerie" : group && !classic ? "Retour au groupe" : loaderData.connected ? "Retour au fil" : "Retour à l’accueil"}
      </a>
      <h1>{available ? "Publication" : "Publication indisponible"}</h1>
      {available ? (
        <article className={hasImage ? "public-post public-post-with-image" : "public-post"}
          aria-label={loaderData.kind === "preview" ? "Publication publique de test" : "Publication"}>
          {loaderData.connected && loaderData.kind === "personal" ? <div className="post-heading">
            <PostHeading author={loaderData.authorHref ? <Link to={loaderData.authorHref}>{loaderData.authorProfile?.displayName ?? loaderData.author}</Link> : loaderData.author}
              image={loaderData.authorProfile?.avatar} meta={<>
                {loaderData.authorProfile && <span>@{loaderData.authorProfile.username}</span>}
                <time dateTime={loaderData.createdAt}>{loaderData.timeLabel}</time>
                <span aria-hidden="true">·</span><span className="post-audience">{group ? group.name : audienceLabels[loaderData.audience]}</span>
                {loaderData.editedAt && <><span aria-hidden="true">·</span><time dateTime={loaderData.editedAt}>Modifié</time></>}
              </>}>
              {(loaderData.canEditPublication || loaderData.reportAuthorId) && <SecondaryActions label="Gérer la publication">
                {loaderData.canEditPublication && <>
                  <Link to={publicationEditHref(loaderData.publicationId)}>Modifier la publication</Link>
                  <Link to={publicationRemoveHref(loaderData.publicationId)}>Retirer la publication</Link>
                </>}
                {loaderData.reportAuthorId && <>
                  <Link to={reportHref("profile", loaderData.reportAuthorId)}>Signaler le profil</Link>
                  <Link to={blockHref(loaderData.reportAuthorId, "/publications/" + loaderData.publicationId)}>Bloquer ce compte</Link>
                </>}
              </SecondaryActions>}
            </PostHeading>
          </div> : <div className="post-heading">
            <div className="post-avatar"><UserRound size={23} strokeWidth={1.7} aria-hidden="true" /></div>
            <div>
              <div className="post-author">{loaderData.kind === "personal" && loaderData.authorHref
                ? <Link to={loaderData.authorHref}>{loaderData.author}</Link> : loaderData.author}</div>
              <div className="post-meta">
                <time dateTime={loaderData.createdAt}>{loaderData.timeLabel}</time>
                <span aria-hidden="true">·</span>
                <span className="post-audience">
                  {loaderData.audience === "PUBLIC" ? <Globe size={14} aria-hidden="true" /> : <UsersRound size={14} aria-hidden="true" />}
                  {group ? group.name + (group.visibility === "OPEN" ? " · Groupe ouvert" : " · Groupe privé") : audienceLabels[loaderData.audience]}
                </span>
                {loaderData.kind === "personal" && loaderData.editedAt && <>
                  <span aria-hidden="true">·</span><time dateTime={loaderData.editedAt}>Modifié</time>
                </>}
              </div>
            </div>
          </div>}
          {fixtureImage && (
            <img className="post-picture" src={lisbonPreview} alt="Un tram jaune dans une rue de Lisbonne au coucher du soleil" />
          )}
          {!!items.length && <PublishedMediaCarousel key={items[0].url} items={items} reportPublication={loaderData.connected && loaderData.kind === "personal" ? loaderData.publicationId : undefined} reportRevision={loaderData.kind === "personal" ? loaderData.revision : undefined} />}
          {loaderData.body && <p className="post-body">{loaderData.connected ? <TopicText body={loaderData.body} /> : loaderData.body}</p>}
          {loaderData.kind === "personal" && loaderData.reaction &&
            <PostActionBar className="post-interactions">
              {!group?.readOnly && <ReactionPicker publicationId={loaderData.publicationId} summary={loaderData.reaction} />}
              <a className="feed-post-details" href="#commentaires"><MessageCircle size={20} aria-hidden="true" /><span>Commentaires</span></a>
              <ShareActions id={loaderData.publicationId} restricted={loaderData.audience !== "PUBLIC"} repostAllowed={!group} />
              <SaveButton id={loaderData.publicationId} saved={loaderData.saved} />
              <Link to={reportHref("publication", loaderData.publicationId)}>Signaler la publication</Link>
            </PostActionBar>}
          {loaderData.kind === "personal" && (loaderData.connected || loaderData.comments.items.length > 0) &&
            <PublicationComments id={loaderData.publicationId} policy={loaderData.commentPolicy}
              canWrite={loaderData.canWriteComment} canManage={loaderData.canManageComments} group={Boolean(group)} {...loaderData.comments} />}
        </article>
      ) : <>
        <p>{loaderData.temporary ? "La publication ne peut pas être chargée pour le moment. Réessaie dans un instant."
          : "Cette publication est inaccessible ou introuvable."}</p>
        {!loaderData.temporary && !loaderData.connected && <p>Connecte-toi pour vérifier si tu as accès à ce lien.</p>}
      </>}
    </main>
  );
  if (loaderData.connected) return <MemberNavigation>{article}</MemberNavigation>;
  return (
    <div className="public-page post-preview-page">
      <SkipContent target="publication-contenu" />
      <header className="topbar">
        <a className="brand" href="/" aria-label="NodeFriends, accueil">
          <svg viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true">
            <path d="M8 23 14 9m4 0 6 13M12 25l9-1" />
            <circle cx="16" cy="6" r="3.3" /><circle cx="8" cy="25" r="3.3" /><circle cx="25" cy="24" r="3.3" />
          </svg>
          <span>NodeFriends</span>
        </a>
        <nav className="publication-account" aria-label="Compte">
          <a className="button button-outline" href={loaderData.signInHref}>Connexion</a>
          <a className="button button-primary" href={nodeWorldAccountLinks.signUp}>Créer un compte</a>
        </nav>
      </header>
      {article}
    </div>
  );
}
