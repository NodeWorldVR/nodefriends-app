import { PostHeading } from "../publications/post-chrome";
import { TopicText } from "../search/topic-text";
import { Link } from "react-router";
import { PublishedMediaCarousel } from "../publications/carousel";
import { audienceLabels } from "../publications/audience";
import { groupVisibilityLabels } from "../groups/groups";
import type { readOwnProfilePosts } from "./posts.server";
import { profileSectionHref } from "./tabs";

type Results = Awaited<ReturnType<typeof readOwnProfilePosts>>;

export function ProfilePosts({ posts, mediaOnly, displayName, avatar, olderHref }: {
  posts: Results; mediaOnly: boolean; displayName: string | null; avatar?: string | null; olderHref?: (before: string) => string;
}) {
  const sectionName = mediaOnly ? "Médias" : "Publications";
  return <section aria-label={sectionName} className="own-posts">
    <h2>{sectionName}</h2>
    {!posts.items.length && <p>{mediaOnly ? "Aucun média publié à afficher." : "Aucune publication à afficher."}</p>}
    {posts.items.map(post => <article key={post.id} className="own-post">
      <PostHeading author={displayName ?? "Membre NodeFriends"} image={avatar} meta={<>
        <time dateTime={post.createdAt}>{post.timeLabel}</time>
        {post.modified && <span>Modifié</span>}
        {post.group
          ? <Link to={"/groupes/" + post.group.id}>{post.group.name} · groupe {groupVisibilityLabels[post.group.visibility].toLowerCase()}</Link>
          : <span>{audienceLabels[post.audience]}</span>}
      </>} />
      {!mediaOnly && post.body && <p className="own-bio"><TopicText body={post.body} /></p>}
      <PublishedMediaCarousel items={post.media} />
      <p><Link to={"/publications/" + post.id}>{post.media.some(item => item.kind === "SHORT") ? "Ouvrir le Short" : "Ouvrir la publication"}</Link></p>
    </article>)}
    {posts.previous && <Link to={olderHref ? olderHref(posts.previous) : profileSectionHref(mediaOnly ? "medias" : "publications", posts.previous)}>Publications précédentes</Link>}
  </section>;
}
