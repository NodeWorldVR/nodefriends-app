import { publicationId as uuid } from "../publications/audience";

export const categories = {
  friends: "Amis", follows: "Abonnements", comments: "Commentaires et mentions", groups: "Groupes", moderation: "Modération", messenger: "Messenger",
} as const;
export type Category = keyof typeof categories;
export const kinds = {
  friend_request: ["friends", "Nouvelle demande d’amitié"],
  friend_accepted: ["friends", "Demande d’amitié acceptée"],
  follow_request: ["follows", "Nouvelle demande d’abonnement"],
  follow_accepted: ["follows", "Demande d’abonnement acceptée"],
  comment: ["comments", "Nouveau commentaire"],
  reply: ["comments", "Nouvelle réponse à ton commentaire"],
  mention_post: ["comments", "Tu as été mentionné dans une publication"],
  mention_comment: ["comments", "Tu as été mentionné dans un commentaire"],
  group_invite: ["groups", "Nouvelle invitation à un groupe"],
  group_approved: ["groups", "Demande d’adhésion acceptée"],
  group_rejected: ["groups", "Demande d’adhésion refusée"],
  moderation_decision: ["moderation", "Nouvelle décision de modération"],
  moderation_lift: ["moderation", "Suspension levée"],
  moderation_appeal: ["moderation", "Réponse à ton recours"],
  report_resolved: ["moderation", "Ton signalement a été traité"],
  messenger_message: ["messenger", "Nouveau message Messenger"],
} as const satisfies Record<string, readonly [Category, string]>;
export type Kind = keyof typeof kinds;
export type AlertEvent = { kind: Kind; eventId: string; targetId: string; actorId?: string };

export function isCategory(value: unknown): value is Category {
  return typeof value === "string" && Object.hasOwn(categories, value);
}
export function isKind(value: string): value is Kind {
  return Object.hasOwn(kinds, value);
}
function row(x: unknown) {
  return x && typeof x === "object" && !Array.isArray(x) ? x as Record<string, unknown> : null;
}
function id(x: unknown) {
  return typeof x === "string" && uuid.test(x) ? x.toLowerCase() : null;
}

export function parseLiveAlert(payload: unknown, recipientId: string): AlertEvent | null {
  const recipient = id(recipientId);
  if (!recipient || typeof payload !== "string" || payload.length > 200_000) return null;
  let event: Record<string, unknown> | null;
  try { event = row(JSON.parse(payload)); } catch { return null; }
  if (event?.type === "dm.message") {
    const thread = row(event.thread), message = row(event.message);
    const actorId = id(row(message?.sender)?.id);
    const eventId = id(message?.id), targetId = id(thread?.id);
    const peers = Array.isArray(thread?.participantIds) ? thread.participantIds.map(id) : [];
    if (!actorId || actorId === recipient || !eventId || !targetId ||
        peers.length !== 2 || !peers.includes(recipient) || !peers.includes(actorId)) return null;
    return { kind: "messenger_message", eventId, targetId, actorId };
  }
  if (event?.type !== "notification.new") return null;
  return friendAlert(event.notification, recipient);
}

export function friendAlert(value: unknown, recipient: string): AlertEvent | null {
  const notification = row(value);
  if (notification?.type !== "APP_ALERT" || notification.entityType !== "friend_request" || notification.href !== "/friends") return null;
  const eventId = id(notification.id), targetId = id(notification.entityId), actorId = id(row(notification.actor)?.id);
  if (!eventId || !targetId || !actorId || actorId === recipient) return null;
  if (notification.title === "New friend request") return { kind: "friend_request", eventId, targetId, actorId };
  if (notification.title === "Friend request accepted") return { kind: "friend_accepted", eventId, targetId, actorId };
  return null;
}
