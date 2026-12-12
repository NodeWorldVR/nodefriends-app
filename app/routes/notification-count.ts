import { verifyPendingMentions } from "../notifications/mentions.server";
import { messengerHeaders, messengerSession } from "../messages/messenger.server";
import { unreadCount } from "../notifications/read.server";
import type { Route } from "./+types/notification-count";

export async function loader({ request }: Route.LoaderArgs) {
  const session = await messengerSession(request);
  if (session) await verifyPendingMentions(session).catch(() => {});
  return session
    ? Response.json({ unread: await unreadCount(session.viewer.userId) }, { headers: messengerHeaders })
    : new Response(null, { status: 401, headers: messengerHeaders });
}
