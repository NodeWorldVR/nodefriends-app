import { data, Form, Link, redirect } from "react-router";
import { feedModes, resolveFeedMode } from "../feed/modes";
import { readPersonalFeed } from "../feed/personal-feed.server";
import { MemberNavigation } from "../member/navigation";
import { PublishedMediaCarousel } from "../publications/carousel";
import { audienceLabels } from "../publications/audience";
import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import type { Route } from "./+types/feed";
import "./feed.css";

const privateHeaders = { "Cache-Control": "private, no-store" };
export function headers() { return privateHeaders; }

export async function loader({ request }: Route.LoaderArgs) {
  const auth = configuredAuth() && getAuthRuntime();
  if (!auth) return redirect("/");
  const url = new URL(request.url);
  const viewer = await auth.readNodeWorldIdentity(request);
  if (!viewer) return redirect("/?next=" + encodeURIComponent(url.pathname + url.search), { headers: privateHeaders });
  const mode = resolveFeedMode(url.searchParams.get("mode"));
  if (mode !== "classique") return data({ mode }, { headers: privateHeaders });
  return data({ mode, ...(await readPersonalFeed(viewer, auth.nodeWorldApi, url.searchParams.get("avant"))) } as const, { headers: privateHeaders });
}

export default function FeedAccess({ loaderData }: Route.ComponentProps) {
  if (loaderData.mode === "shorts") {
    return (
      <main className="feed-shorts">
        <Link className="button button-outline" to="/fil">Retour au fil</Link>
        <h1>Shorts</h1>
        <p>Les vidéos courtes ne sont pas encore raccordées.</p>
      </main>
    );
  }
  return (
    <MemberNavigation>
      <main className="member-feed">
        <h1>Fil d’actualité</h1>
        <nav className="feed-modes" aria-label="Modes du fil">
          {feedModes.map(mode => <Link key={mode.id} to={mode.href} aria-current={loaderData.mode === mode.id ? "page" : undefined}>{mode.label}</Link>)}
        </nav>
        {loaderData.mode === "galerie" ? (
          <section aria-label="Galerie"><p>La mosaïque sera disponible lorsque les médias pourront être publiés.</p></section>
        ) : loaderData.mode === "classique" ? (
          <section aria-label="Classique">
            <p><Link className="button button-primary" to="/publications/creer">Créer une publication</Link></p>
            {!loaderData.friendsAvailable && <p>Les publications de tes amis sont momentanément indisponibles.</p>}
            {loaderData.posts.length === 0 && <p>Aucune publication pour le moment.</p>}
            {loaderData.posts.map(post => (
              <article className="feed-post" key={post.id}>
                <header>
                  <strong>{post.author}</strong>{" · "}
                  <time dateTime={post.createdAt}>{post.timeLabel}</time>{" · "}{audienceLabels[post.audience]}
                </header>
                {!!post.media.length && <PublishedMediaCarousel items={post.media} />}
                {post.body && <p>{post.body}</p>}
                <Link to={"/publications/" + post.id}>Ouvrir la publication</Link>
              </article>
            ))}
            {loaderData.previousLink && <p><Link to={loaderData.previousLink}>Voir les publications précédentes</Link></p>}
          </section>
        ) : null}
        <Form method="post" action="/auth/logout" className="feed-logout">
          <button type="submit" className="button button-outline">Se déconnecter</button>
        </Form>
      </main>
    </MemberNavigation>
  );
}
