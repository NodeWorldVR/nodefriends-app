import { messengerHeaders, messengerSession } from "../messages/messenger.server";
import type { Route } from "./+types/draft-session";

export async function loader({ request }: Route.LoaderArgs) {
  const session = await messengerSession(request);
  return Response.json({ actor: session?.viewer.userId ?? null }, { status: session ? 200 : 401, headers: messengerHeaders });
}
