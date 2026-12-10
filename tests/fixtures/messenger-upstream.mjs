import { createHash, randomUUID } from "node:crypto";
import { once } from "node:events";
import { createServer } from "node:http";

// Contrat Messenger simulé ; un vrai socket local transporte les notifications.
export async function makeMessengerFixture(people, areFriends, isSharedBlock = () => false, usernameForToken = token => /^friend-fixture-([a-z]+)$/.exec(token ?? "")?.[1]) {
  const conversations = new Map(), sockets = new Map(), blocked = new Set();
  const pair = (a, b) => [a, b].sort().join(":");
  const user = id => Object.values(people).find(person => person.id === id);
  const threadPublic = thread => ({
    id: thread.id, status: thread.status, requesterId: thread.requesterId, participantIds: thread.participantIds,
  });
  const reply = (body, status = 200) => Response.json(body, { status });
  const invalid = () => reply({ error: "Not available" }, 404);
  const frame = value => {
    const payload = Buffer.from(JSON.stringify(value));
    const header = payload.length < 126 ? Buffer.from([0x81, payload.length]) : Buffer.from([0x81, 126, payload.length >> 8, payload.length & 255]);
    return Buffer.concat([header, payload]);
  };
  function signal(recipients, payload) {
    for (const id of recipients) for (const socket of sockets.get(id) ?? []) if (!socket.destroyed) socket.write(frame(payload));
  }
  let loseResult = false;
  function submit(from, to, body) {
    const key = pair(from, to);
    if (!user(to) || from === to || blocked.has(key) || isSharedBlock(user(from).username, user(to).username)) return reply({ error: "Forbidden" }, 403);
    if (typeof body !== "string" || !body.trim() || body.trim().length > 2000) return reply({}, 400);
    let thread = conversations.get(key);
    if (!thread) {
      thread = { id: randomUUID(), status: areFriends(user(from).username, user(to).username) ? "ACCEPTED" : "PENDING",
        requesterId: from, participantIds: [from, to], messages: [], latestReads: new Map() };
      conversations.set(key, thread);
    } else if (thread.status !== "ACCEPTED") return reply({}, 403);
    const message = { id: randomUUID(), body: body.trim(), sender: user(from), createdAt: new Date().toISOString() };
    thread.messages.push(message);
    const result = { thread: threadPublic(thread), message };
    signal(thread.participantIds, { type: "dm.message", ...result });
    if (loseResult) { loseResult = false; return reply({}, 502); }
    return reply(result);
  }
  const server = createServer((_request, response) => response.writeHead(404).end());
  function upgrade(request, socket, token) {
    const me = usernameForToken(token);
    const key = request.headers["sec-websocket-key"];
    if (!request.headers.origin || !me || !people[me] || typeof key !== "string") {
      socket.end("HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n");
      return;
    }
    const accept = createHash("sha1").update(key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11").digest("base64");
    socket.write("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: " + accept + "\r\n\r\n");
    const id = people[me].id;
    const set = sockets.get(id) ?? new Set();
    sockets.set(id, set);
    set.add(socket);
    socket.on("close", () => { set.delete(socket); if (!set.size) sockets.delete(id); });
    socket.on("error", () => socket.destroy());
    socket.on("data", chunk => { if ((chunk[0] & 15) === 8) socket.destroy(); });
    socket.write(frame({ type: "ready", user: { id } }));
  }
  server.on("upgrade", (request, socket) => {
    if (request.url !== "/ws") return socket.destroy();
    upgrade(request, socket, request.headers.authorization?.match(/^Bearer (\S+)$/)?.[1]);
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const NativeSocket = globalThis.WebSocket;
  globalThis.WebSocket = class TestMessengerSocket extends NativeSocket {
    constructor(url, options) {
      const target = new URL(url);
      if (target.origin === "wss://nodeworld.example") {
        target.protocol = "ws:";
        target.hostname = "127.0.0.1";
        target.port = String(server.address().port);
      }
      super(target, options);
    }
  };

  return {
    upgrade,
    api(me, url, init) {
      const id = people[me].id;
      const mine = [...conversations.values()].filter(thread => thread.participantIds.includes(id));
      if (url.pathname === "/chat") return reply({ conversations: mine.filter(thread => thread.status === "ACCEPTED" || thread.status === "PENDING" && thread.requesterId === id).map(thread => ({
        id: thread.id, status: thread.status, user: user(thread.participantIds.find(p => p !== id)), lastMessage: thread.messages.at(-1),
      })) });
      if (url.pathname === "/chat/requests") return reply({ requests: mine.filter(thread => thread.status === "PENDING" && thread.requesterId !== id)
        .map(thread => ({ id: thread.id, requester: user(thread.requesterId), preview: thread.messages[0]?.body })) });
      const contact = /^\/chat\/([^/]+)\/messages$/.exec(url.pathname);
      if (contact) {
        const to = contact[1];
        const thread = conversations.get(pair(id, to));
        if (init.method === "GET") {
          // L’API réelle marque l’historique lu sur la dernière page, même sans POST.
          if (thread && !url.searchParams.has("before")) thread.latestReads.set(id, thread.messages.length);
          return reply({ thread: thread ? threadPublic(thread) : null, messages: thread?.messages ?? [], hasMore: false });
        }
        if (init.method === "POST") return submit(id, to, JSON.parse(init.body).body);
      }
      const answer = /^\/chat\/requests\/([^/]+)\/(accept|reject)$/.exec(url.pathname);
      if (answer && init.method === "POST") {
        const thread = mine.find(entry => entry.id === answer[1] && entry.status === "PENDING" && entry.requesterId !== id);
        if (!thread) return invalid();
        thread.status = answer[2] === "accept" ? "ACCEPTED" : "REJECTED";
        signal(thread.participantIds, { type: "dm.thread.updated", thread: threadPublic(thread) });
        return reply({ success: true });
      }
      return invalid();
    },
    notifyBlock(from, to) {
      signal([people[from].id, people[to].id], { type: "dm.thread.updated" });
    },
    notifyFriend(recipient, actor, requestId, accepted) {
      signal([people[recipient].id], { type: "notification.new", notification: {
        id: randomUUID(), entityType: "friend_request", entityId: requestId, type: "APP_ALERT",
        title: accepted ? "Friend request accepted" : "New friend request", href: "/friends", actor: people[actor],
      } });
    },
    relation(from, to) { return blocked.has(pair(people[from].id, people[to].id)); },
    command(values) {
      if (values.op === "drop") { loseResult = true; return { armed: true }; }
      if (values.op === "external") return { status: submit(people[values.from].id, people[values.to].id, values.body).status };
      if (values.op === "block") {
        const ids = [people[values.from].id, people[values.to].id];
        blocked.add(pair(...ids));
        signal(ids, { type: "dm.thread.updated" });
        return { blocked: true };
      }
      if (values.op === "remove-fixture-message") {
        const thread = conversations.get(pair(people[values.from].id, people[values.to].id));
        if (!thread) return { removed: false };
        const before = thread.messages.length;
        thread.messages = thread.messages.filter(message => message.body !== values.body);
        return { removed: thread.messages.length < before };
      }
      if (values.op === "repeat") {
        const thread = conversations.get(pair(people[values.from].id, people[values.to].id));
        if (thread?.messages.length) signal(thread.participantIds, { type: "dm.message", thread: threadPublic(thread), message: thread.messages.at(-1) });
        return { repeated: Boolean(thread?.messages.length) };
      }
      if (values.op === "snapshot") {
        const thread = conversations.get(pair(people[values.from].id, people[values.to].id));
        const reader = people[values.to].id;
        return { threadId: thread?.id, messages: thread?.messages.map(item => item.body) ?? [],
          sockets: [...sockets.values()].reduce((acc, set) => acc + set.size, 0),
          recipientSockets: sockets.get(reader)?.size ?? 0,
          unread: thread?.messages.slice(thread.latestReads.get(reader) ?? 0).filter(item => item.sender.id !== reader).length ?? 0 };
      }
      return null;
    },
    stop() {
      for (const set of sockets.values()) for (const socket of set) socket.destroy();
      server.close();
    },
  };
}
