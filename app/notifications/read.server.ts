import { followsPath } from "../follows/follows";
import { mentionDestination } from "./mentions.server";
import { canReadCommentCap } from "../publications/lifecycle";
import { messengerSession } from "../messages/messenger.server";
import { authorizedPublication, nodeWorldPublicationIdentity } from "../publications/repository.server";
import { nodeWorldFriends } from "../friends/nodeworld-friends.server";
import { accountStatusPath } from "../moderation/decisions";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import type { NodeFriendsNotification } from "../generated/prisma/client";

type Session = NonNullable<Awaited<ReturnType<typeof messengerSession>>>;

export function unreadCount(userId: string) {
  return getNodeFriendsDb()!.nodeFriendsNotification.count({ where: { recipientId: userId, readAt: null, mentionPending: false } });
}

/** Résout seulement des chemins internes. L’accès est revérifié, sans récupérer de message. */
export async function alertDestination(alert: NodeFriendsNotification, session: Session): Promise<string | null> {
  const db = getNodeFriendsDb()!;
  const { viewer, auth } = session;
  const { targetId, eventId, actorId } = alert;
  if (actorId) {
    const current = await nodeWorldPublicationIdentity(auth.nodeWorldApi, viewer, actorId);
    if (current.access === "blocked" || current.access === "unverified") return null;
  }
  switch (alert.kind) {
    case "follow_request":
    case "follow_accepted": {
      if (!actorId) return null;
      const where = alert.kind === "follow_request"
        ? { followerId: actorId, followedId: viewer.userId, acceptedAt: null }
        : { followerId: viewer.userId, followedId: actorId, acceptedAt: { not: null } };
      return await db.nodeFriendsFollow.findFirst({ where: { id: targetId, ...where }, select: { id: true } }) ? followsPath : null;
    }
    case "mention_post":
    case "mention_comment":
      return mentionDestination(alert, session);
    case "friend_request":
    case "friend_accepted": {
      const current = await nodeWorldFriends(auth.nodeWorldApi, viewer.idToken).read().catch(() => null);
      const available = alert.kind === "friend_accepted"
        ? current?.friends.some(person => person.id === actorId)
        : current?.received.some(request => request.id === targetId && request.person.id === actorId);
      return available ? "/amis" : null;
    }
    case "comment":
    case "reply": {
      const [post, comment] = await Promise.all([
        authorizedPublication(targetId, viewer, auth.nodeWorldApi),
        db.nodeFriendsPublicationComment.findFirst({
          where: { id: eventId, publicationId: targetId, deletedAt: null, hiddenByReportId: null }, select: { id: true, audienceCap: true },
        }),
      ]);
      return post && comment && canReadCommentCap(comment.audienceCap, post.access) ? "/publications/" + targetId + "#commentaires" : null;
    }
    case "group_invite": {
      const invite = await db.nodeFriendsGroupInvitation.findFirst({
        where: { id: eventId, invitedUserId: viewer.userId, groupId: targetId, group: { ready: true, visibility: "PRIVATE" } }, select: { id: true },
      });
      return invite ? "/groupes/invitations" : null;
    }
    case "group_approved": {
      const membership = await db.nodeFriendsGroupMember.findFirst({
        where: { groupId: targetId, userId: viewer.userId, group: { ready: true } }, select: { groupId: true },
      });
      return membership ? "/groupes/" + targetId : null;
    }
    case "moderation_decision":
    case "moderation_lift":
    case "moderation_appeal": {
      const decision = await db.nodeFriendsReport.findFirst({
        where: { id: targetId, subjectId: viewer.userId, decidedAt: { not: null } }, select: { id: true },
      });
      return decision ? accountStatusPath : null;
    }
    case "messenger_message":
      // L’inbox seule ne marque aucune conversation comme lue, contrairement à /messages?avec=…
      return "/messages";
    default:
      return null;
  }
}
