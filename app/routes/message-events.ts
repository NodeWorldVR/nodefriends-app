import { managedSessionStillOpen } from "../sessions/management.server";
import { nodeFriendsSessionCookie, readOpaqueCookie } from "../sessions/cookies.server";
import { sessionHashForToken } from "../sessions/renewable-store.server";
import { sharedBlockUpdate } from "../follows/follows";
import { reconcileBlockedFollows } from "../follows/repository.server";
import { closedProfiles } from "../closure/repository.server";
import { parseLiveAlert } from "../notifications/events";
import { publishAlert } from "../notifications/repository.server";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import { messengerHeaders, messengerSession } from "../messages/messenger.server";
import { messengerRefreshSignal } from "../messages/messenger";
import type { Route } from "./+types/message-events";

const connections = new Map<string, number>();
const encoder = new TextEncoder();
const span = 55_000;

export async function loader({ request }: Route.LoaderArgs) {
  const session = await messengerSession(request);
  if (!session) return new Response(null, { status: 401, headers: messengerHeaders });
  const userId = session.viewer.userId;
  const auth = session.auth;
  const db = getNodeFriendsDb();
  const tokenHash = sessionHashForToken(await readOpaqueCookie(nodeFriendsSessionCookie, request.headers.get("Cookie")));
  if (!db || !tokenHash) return new Response(null, { status: 401, headers: messengerHeaders });
  const isOpen = () => managedSessionStillOpen(db, userId, tokenHash);
  if ((connections.get(userId) ?? 0) >= 4) return new Response(null, { status: 429, headers: messengerHeaders });
  const url = new URL("ws", session.auth.nodeWorldApi);
  url.protocol = "wss:";
  // Extension WebSocket de Node 24 (Undici), uniquement sur le serveur.
  // Une authentification par en-tête évite de placer le jeton dans l’URL.
  const ServerWebSocket = WebSocket as unknown as new (target: URL, init: { headers: Record<string, string> }) => WebSocket;
  let socket: WebSocket;
  try {
    socket = new ServerWebSocket(url, { headers: {
      Authorization: `Bearer ${session.viewer.idToken}`,
      Origin: new URL(request.url).origin,
    } });
  }
  catch { return new Response(null, { status: 503, headers: messengerHeaders }); }
  connections.set(userId, (connections.get(userId) ?? 0) + 1);
  let stop = () => {};
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      let done = false;
      const send = (payload: string) => {
        if (done || controller.desiredSize === null || controller.desiredSize <= 0) return;
        try { controller.enqueue(encoder.encode(payload)); } catch { stop(); }
      };
      const ping = setInterval(() => {
        void isOpen().then(active => { if (!active) stop(); else send(": heartbeat\n\n"); }).catch(stop);
      }, 15_000);
      const lease = setTimeout(() => stop(), span);
      function onMessage(event: MessageEvent) {
        const refresh = messengerRefreshSignal(event.data);
        const alert = db && parseLiveAlert(event.data, userId);
        const block = sharedBlockUpdate(event.data);
        if (!db || (!refresh && !alert && !block)) return;
        void Promise.all([closedProfiles([userId], db), isOpen()]).then(async ([closed, active]) => {
          if (done || closed.size || !active) { stop(); return; }
          if (block) {
            const current = await auth.readNodeWorldIdentity(request);
            if (!current || current.userId !== userId) { stop(); return; }
            await reconcileBlockedFollows(current, auth.nodeWorldApi);
          }
          if (refresh) send("event: refresh\ndata: 1\n\n");
          if (alert) {
            await publishAlert(db, userId, alert);
            send("event: notifications\ndata: 1\n\n");
          }
        }).catch(() => { /* Une indisponibilité locale ne modifie pas Messenger. */ });
      }
      stop = () => {
        if (done) return;
        done = true;
        clearInterval(ping);
        clearTimeout(lease);
        request.signal.removeEventListener("abort", stop);
        socket.removeEventListener("message", onMessage);
        try { socket.close(); } catch { /* Socket déjà terminé. */ }
        const remaining = (connections.get(userId) ?? 1) - 1;
        if (remaining > 0) connections.set(userId, remaining);
        else connections.delete(userId);
        try { controller.close(); } catch { /* Navigateur déconnecté. */ }
      };
      socket.addEventListener("message", onMessage);
      socket.addEventListener("error", stop, { once: true });
      socket.addEventListener("close", stop, { once: true });
      if (request.signal.aborted) { stop(); return; }
      request.signal.addEventListener("abort", stop, { once: true });
      send("retry: 6000\n\n");
    },
    cancel() { stop(); },
  });
  return new Response(stream, { headers: {
    ...messengerHeaders, "Content-Type": "text/event-stream; charset=utf-8", "X-Accel-Buffering": "no",
  } });
}
