import { readPersonalFeed } from "../feed/personal-feed.server";
import { parseFeedUpdateQuery } from "../feed/updates";
import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import type { Route } from "./+types/feed-updates";

const headers = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };

export async function loader({ request }: Route.LoaderArgs) {
  const auth = configuredAuth() && getAuthRuntime();
  const viewer = auth && await auth.readNodeWorldIdentity(request);
  if (!auth || !viewer) return new Response(null, { status: 401, headers });

  const probe = parseFeedUpdateQuery(new URL(request.url).searchParams);
  if (!probe) return new Response(null, { status: 400, headers });
  try {
    const signal = AbortSignal.any([request.signal, AbortSignal.timeout(8_000)]);
    const { posts, friendsAvailable } = await readPersonalFeed(viewer, auth.nodeWorldApi, null, probe.mode, { ...probe, signal });
    if (!friendsAvailable && !posts.length) return new Response(null, { status: 503, headers });
    return Response.json({ available: posts.length > 0 }, { headers });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
