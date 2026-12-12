import { groupCoverKey, groupHeaders, groupSession } from "../groups/groups.server";
import { configuredMediaStorage } from "../media/storage.server";
import type { Route } from "./+types/group-cover-file";

const headers = { ...groupHeaders, "X-Content-Type-Options": "nosniff", "Cross-Origin-Resource-Policy": "same-origin" };
const absent = () => new Response(null, { status: 404, headers });

export async function loader({ request, params }: Route.LoaderArgs) {
  if (!await groupSession(request)) return absent();
  const key = await groupCoverKey(params.id);
  if (!key) return absent();
  try {
    const cover = await configuredMediaStorage()?.read(key);
    if (!cover) return absent();
    return new Response(cover.body, { headers: { ...headers, "Content-Type": "image/webp" } });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
