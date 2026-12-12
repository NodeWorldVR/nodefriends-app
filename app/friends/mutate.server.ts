import { NodeWorldFriendsError, type FriendsAction, type nodeWorldFriends } from "./nodeworld-friends.server";
import type { pendingFriendRequests } from "./pending-requests.server";

export async function mutateFriends(
  actor: string, service: ReturnType<typeof nodeWorldFriends>, pending: ReturnType<typeof pendingFriendRequests>, intent: FriendsAction,
) {
  if (intent.kind === "send" && (await pending.list(actor)).some(row => row.recipientUsername === intent.username)) {
    return { ok: false, message: "Une demande locale existe déjà pour ce pseudo.", status: 409 };
  }
  const result = await service.mutate(intent).catch(async (error: unknown) => {
    if (intent.kind !== "send" || !(error instanceof NodeWorldFriendsError) || !error.waitlisted) throw error;
    await pending.save(actor, intent.username);
    return "queued" as const;
  });
  const reply = (message: string) => ({ ok: true, message, status: 200 });
  if (result === "queued") return reply("Demande conservée dans NodeFriends. Elle n’a pas encore été envoyée.");
  if (intent.kind === "send") await pending.clear(actor, intent.username);
  if (result === "sent") return reply("Demande d’amitié envoyée.");
  if (result === "accepted") return reply("Vous êtes maintenant amis.");
  return reply(intent.kind === "remove" ? "Ami retiré." : intent.kind === "reject" ? "Demande refusée." : "Demande annulée.");
}

export function friendMutationError(error: unknown) {
  const status = error instanceof NodeWorldFriendsError ? error.status : 502;
  const message = status === 403 ? "Les amitiés ne sont pas accessibles pour ce compte côté NodeWorld."
    : status === 404 || status === 409 ? "Cette personne ou cette demande n’est plus disponible, ou la relation existe déjà."
    : status === 429 ? "Trop de demandes. Réessaie plus tard."
    : status === 400 ? "Cette demande n’est pas valable."
    : "NodeWorld n’a pas confirmé l’opération. Consulte tes demandes avant de réessayer.";
  return { ok: false, message, status };
}
