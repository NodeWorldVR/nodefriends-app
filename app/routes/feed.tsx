import { PostActionBar, PostHeading } from "../publications/post-chrome";
import { MessageCircle, Plus } from "lucide-react";
import { TopicText } from "../search/topic-text";
import { useCallback, useEffect, useRef } from "react";
import { data, Link, redirect, useLocation } from "react-router";
import { Music2, Play } from "lucide-react";
import { classicEntry, feedModes, galleryEntry, galleryPublicationHref, resolveFeedMode } from "../feed/modes";
import { NewPublications } from "../feed/new-publications";
import { feedSnapshotTime, readPersonalFeed } from "../feed/personal-feed.server";
import { readShortsAutoplay } from "../feed/shorts-preferences.server";
import { shortsEntry } from "../feed/shorts";
import { FeedUnavailable } from "../feed/unavailable";
import { ShortsView } from "../feed/shorts-view";
import { MemberNavigation } from "../member/navigation";
import { SaveButton } from "../publications/save-button";
import { savedIds } from "../publications/saved.server";
import { ShareActions } from "../publications/share-actions";
import { ReactionPicker } from "../publications/reaction-picker";
import { emptyReactionSummary } from "../publications/reactions";
import { readReactionSummaries } from "../publications/reactions.server";
import { PublishedMediaCarousel } from "../publications/carousel";
import { audienceLabels, publicationId } from "../publications/audience";
import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import type { Route } from "./+types/feed";
import { observeViewedContent, useFeedPersonalizationScope, usePersonalizedFeed } from "../feed/use-personalization";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import "./feed.css";

const emptyFeed = [] as const;

const privateHeaders = { "Cache-Control": "private, no-store" };
export function headers() { return privateHeaders; }

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const mode = resolveFeedMode(url.searchParams.get("mode"));
  const cursor = url.searchParams.get("avant");
  const before = cursor && publicationId.test(cursor) ? cursor : null;
  const unavailable = () => data({ mode, before, unavailable: true } as const, { status: 503, headers: privateHeaders });
  try {
    const auth = configuredAuth() && getAuthRuntime();
    if (!auth) return redirect("/");
    const viewer = await auth.readNodeWorldIdentity(request);
    if (!viewer) {
      const fallback = await auth.protectedFeed(request);
      if (fallback?.status === 503) return unavailable();
      return fallback ?? redirect("/?next=" + encodeURIComponent(url.pathname + url.search), { headers: privateHeaders });
    }
    const db = process.env.NODEFRIENDS_FEED_PERSONALIZATION === "1" ? getNodeFriendsDb() : null;
    const interests = db ? (await db.nodeFriendsProfileDetails.findUnique({ where: { userId: viewer.userId },
      select: { interests: true } }).catch(() => null))?.interests ?? [] : undefined;
    if (mode === "shorts") {
      const [feed, autoplay] = await Promise.all([
        readPersonalFeed(viewer, auth.nodeWorldApi, before, mode),
        readShortsAutoplay(viewer.userId),
      ]);
      const reactions = await readReactionSummaries(feed.posts.map(post => post.id), viewer.userId);
      const clips = feed.posts.flatMap(post => {
        const media = post.media.find(item => item.kind === "SHORT");
        return media ? [{ id: post.id, author: post.author, avatar: post.avatar, body: post.body, url: media.url, tracks: media.tracks, reaction: post.group?.readOnly ? null : reactions.get(post.id) ?? emptyReactionSummary }] : [];
      });
      return data({ mode, clips, autoplay, interests, friendsAvailable: feed.friendsAvailable, previousLink: feed.previousLink, before, unavailable: false } as const, { headers: privateHeaders });
    }
    const seenAt = await feedSnapshotTime();
    const feed = await readPersonalFeed(viewer, auth.nodeWorldApi, before, mode);
    if (mode === "galerie") return data({ mode, interests, seenAt, galleryViewer: viewer.userId, galleryBefore: before, ...feed, unavailable: false } as const, { headers: privateHeaders });
    const ids = feed.posts.filter(post => !post.repost).map(post => post.id);
    const [reactions, saved] = await Promise.all([readReactionSummaries(ids, viewer.userId), savedIds(viewer.userId, ids)]);
    return data({ mode, interests, seenAt, classicViewer: viewer.userId, ...feed, unavailable: false, posts: feed.posts.map(post => ({
      ...post, reaction: reactions.get(post.id) ?? emptyReactionSummary, saved: saved.has(post.id),
    })) } as const, { headers: privateHeaders });
  } catch {
    return unavailable();
  }
}

export default function FeedAccess({ loaderData }: Route.ComponentProps) {
  const actor = useFeedPersonalizationScope();
  const entryKey = useLocation().key;
  const interests = loaderData.unavailable ? undefined : loaderData.interests;
  const classic = usePersonalizedFeed(!loaderData.unavailable && loaderData.mode === "classique" ? loaderData.posts : emptyFeed,
    interests, actor, entryKey + "/classique");
  const gallery = usePersonalizedFeed(!loaderData.unavailable && loaderData.mode === "galerie" ? loaderData.posts : emptyFeed,
    interests, actor, entryKey + "/galerie");
  const clips = usePersonalizedFeed(!loaderData.unavailable && loaderData.mode === "shorts" ? loaderData.clips : emptyFeed,
    interests, actor, entryKey + "/shorts");
  const viewedShort = useCallback((id: string, body: string) => observeViewedContent(actor, id, body), [actor]);
  const shortsLink = useRef<HTMLAnchorElement>(null);
  const formerMode = useRef(loaderData.mode);
  useEffect(() => {
    if (formerMode.current === "shorts" && loaderData.mode !== "shorts") {
      shortsLink.current?.focus({ preventScroll: true });
    }
    formerMode.current = loaderData.mode;
  }, [loaderData.mode]);
  if (loaderData.mode === "shorts") {
    if (loaderData.unavailable) return <FeedUnavailable mode={loaderData.mode} before={loaderData.before} />;
    return <ShortsView key={loaderData.before ?? "shorts"} clips={clips} onViewed={actor ? viewedShort : undefined} autoplay={loaderData.autoplay}
      friendsAvailable={loaderData.friendsAvailable} previousLink={loaderData.previousLink} />;
  }
  return (
    <MemberNavigation>
      <main className="member-feed">
        {!loaderData.unavailable && <h1>Fil d’actualité</h1>}
        <nav className="feed-modes" aria-label="Modes du fil">
          {feedModes.map(mode => <Link key={mode.id} ref={mode.id === "shorts" ? shortsLink : undefined} to={mode.href} state={mode.id === "shorts" ? shortsEntry : undefined} aria-current={loaderData.mode === mode.id ? "page" : undefined}>{mode.label}</Link>)}
        </nav>
        {loaderData.unavailable ? <FeedUnavailable mode={loaderData.mode} before={loaderData.before} /> : <>
          <NewPublications mode={loaderData.mode} since={loaderData.seenAt} ids={loaderData.posts.map(post => post.id)} />
          {loaderData.mode === "galerie" ? (
            <section className="feed-gallery" aria-label="Galerie">
              {!loaderData.friendsAvailable && <p>Les publications de tes amis sont momentanément indisponibles.</p>}
              {loaderData.posts.length === 0 && loaderData.friendsAvailable && <p>Aucune publication avec des médias pour le moment.</p>}
              <ul className="feed-mosaic" aria-label="Publications avec des médias">
                {gallery.map(post => {
                  const first = post.media[0];
                  if (!first) return null;
                  const format = first.kind === "PHOTO" ? "Photo" : first.kind === "MUSIC" ? "Musique" : "Vidéo";
                  const caption = post.body.trim();
                  return (
                    <li key={post.id} data-publication={post.id}>
                      <Link to={galleryPublicationHref(post.id)} state={galleryEntry(post.id, loaderData.galleryViewer, loaderData.galleryBefore)} aria-label={`Ouvrir la publication de ${post.author} · ${format}${first.alt ? " · " + first.alt : ""}${caption ? " · " + caption : ""}`}>
                        {first.kind === "PHOTO" && <img src={first.url} alt="" loading="lazy" decoding="async" />}
                        {first.kind === "VIDEO" && <>
                          <video src={first.url} preload="metadata" playsInline muted aria-hidden="true" />
                          <Play className="feed-tile-type" size={27} aria-hidden="true" />
                      </>}
                      {first.kind === "MUSIC" && <Music2 className="feed-tile-music" size={42} aria-hidden="true" />}
                    </Link>
                  </li>
                );
              })}
            </ul>
            {loaderData.previousLink && <p><Link to={loaderData.previousLink}>Voir les publications précédentes</Link></p>}
          </section>
        ) : loaderData.mode === "classique" ? (
          <section aria-label="Classique">
            <Link className="feed-compose-entry" to="/publications/creer"><Plus aria-hidden="true" size={20} /> Créer une publication</Link>
            {!loaderData.friendsAvailable && <p>Les publications de tes amis sont momentanément indisponibles.</p>}
            {loaderData.posts.length === 0 && loaderData.friendsAvailable && <p>Aucune publication pour le moment.</p>}
            {classic.map(post => (
              <article className="feed-post" key={post.id} data-publication={post.id}>
                <PostHeading author={post.author} image={post.avatar} meta={<>
                  {post.repost && <span>a repartagé ·</span>}
                  <time dateTime={post.createdAt}>{post.timeLabel}</time>{post.modified && <span> · Modifié</span>}
                  {!post.repost && <>{" · "}{post.group ? <Link to={"/groupes/" + post.group.id}>{post.group.name}</Link> : audienceLabels[post.audience]}</>}
                </>} />
                {post.repost ? <>
                  {post.body && <p className="repost-quote"><TopicText body={post.body} /></p>}
                  <div className="reposted-original">
                    <strong>{post.repost.author}</strong>{" · "}{audienceLabels[post.audience]}
                    {post.repost.body && <p><TopicText body={post.repost.body} /></p>}
                    {!!post.media.length && <PublishedMediaCarousel items={post.media} />}
                    <p><Link to={"/publications/" + post.repost.originalId} state={classicEntry(post.repost.originalId, loaderData.classicViewer)}>{post.repost.isShort ? "Ouvrir le Short d’origine" : "Ouvrir la publication d’origine"}</Link></p>
                  </div>
                </> : <>
                  {post.body && post.media.length === 0 && <p><TopicText body={post.body} /></p>}
                  {!!post.media.length && <PublishedMediaCarousel items={post.media} />}
                  <PostActionBar>
                    {!post.group?.readOnly && <ReactionPicker publicationId={post.id} summary={post.reaction} />}
                    <Link className="feed-post-details" to={"/publications/" + post.id} state={classicEntry(post.id, loaderData.classicViewer)} aria-label="Ouvrir la publication" title="Ouvrir la publication et voir le média en entier"><MessageCircle size={20} aria-hidden="true" /><span>Ouvrir la publication</span></Link>
                    <ShareActions id={post.id} restricted={post.audience !== "PUBLIC"} repostAllowed={!post.group} />
                    <SaveButton id={post.id} saved={post.saved} />
                  </PostActionBar>
                  {post.body && post.media.length > 0 && <p><TopicText body={post.body} /></p>}
                </>}
              </article>
            ))}
            {loaderData.previousLink && <p><Link to={loaderData.previousLink}>Voir les publications précédentes</Link></p>}
          </section>
        ) : null}
        </>}
      </main>
    </MemberNavigation>
  );
}
