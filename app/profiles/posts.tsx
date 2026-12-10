import { MessageCircle } from "lucide-react";
import { SecondaryActions } from "../member/visual-components";
import { ReactionPicker } from "../publications/reaction-picker";
import { emptyReactionSummary, type ReactionSummary } from "../publications/reactions";
import { ShareActions } from "../publications/share-actions";
import { PostActionBar } from "../publications/post-chrome";
import { PostHeading } from "../publications/post-chrome";
import { TopicText } from "../search/topic-text";
import { Link } from "react-router";
import { PublishedMediaCarousel } from "../publications/carousel";
import { audienceLabels } from "../publications/audience";
import { groupVisibilityLabels } from "../groups/groups";
import type { readOwnProfilePosts } from "./posts.server";
import { profileSectionHref } from "./tabs";

type Results = Awaited<ReturnType<typeof readOwnProfilePosts>>;

export function ProfilePosts({ posts, mediaOnly, displayName, avatar, ownReactions, olderHref }: {
  posts: Results; mediaOnly: boolean; displayName: string | null; avatar?: string | null; ownReactions?: Record<string, ReactionSummary>; olderHref?: (before: string) => string;
}) {
  const sectionName = mediaOnly ? "Médias" : "Publications";
  return <section aria-label={sectionName} className="own-posts">
    <h2 className={ownReactions && !mediaOnly ? "visual-sr" : undefined}>{sectionName}</h2>
    {!posts.items.length && <p>{mediaOnly ? "Aucun média publié à afficher." : "Aucune publication à afficher."}</p>}
    {posts.items.map(post => <article key={post.id} className="own-post">
      <PostHeading author={displayName ?? "Membre NodeFriends"} image={avatar} meta={<>
        <time dateTime={post.createdAt}>{post.timeLabel}</time>
        {post.modified && <span>Modifié</span>}
        {post.group
          ? <Link to={"/groupes/" + post.group.id}>{post.group.name} · groupe {groupVisibilityLabels[post.group.visibility].toLowerCase()}</Link>
          : <span>{audienceLabels[post.audience]}</span>}
      </>}>
        {ownReactions && <SecondaryActions label="Options de la publication">
          <Link to={"/publications/" + post.id}>{post.media.some(item => item.kind === "SHORT") ? "Ouvrir le Short" : "Ouvrir la publication"}</Link>
        </SecondaryActions>}
      </PostHeading>
      {!mediaOnly && post.body && <p className="own-bio"><TopicText body={post.body} /></p>}
      <PublishedMediaCarousel items={post.media} />
      {ownReactions ? <PostActionBar className="own-post-action-bar">
        {!post.group?.readOnly && <ReactionPicker publicationId={post.id} summary={ownReactions[post.id] ?? emptyReactionSummary} />}
        <Link className="profile-comment-link" to={"/publications/" + post.id + "#commentaires"}>
          <MessageCircle size={20} aria-hidden="true" /> Commenter
        </Link>
        <ShareActions id={post.id} restricted={post.audience !== "PUBLIC"} repostAllowed={!post.group} />
      </PostActionBar> : <p><Link to={"/publications/" + post.id}>{post.media.some(item => item.kind === "SHORT") ? "Ouvrir le Short" : "Ouvrir la publication"}</Link></p>}
    </article>)}
    {posts.previous && <Link to={olderHref ? olderHref(posts.previous) : profileSectionHref(mediaOnly ? "medias" : "publications", posts.previous)}>Publications précédentes</Link>}
  </section>;
}
