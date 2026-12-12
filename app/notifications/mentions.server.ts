import { randomUUID } from "node:crypto";
import type { NodeFriendsNotification, Prisma } from "../generated/prisma/client";
import { canReadCommentCap } from "../publications/lifecycle";
import {
  authorizedPublication, lockReadablePublication, nodeWorldVerifiedPublicationIdentity,
  type AuthorizedPublication, type PublicationViewer,
} from "../publications/repository.server";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import { mentionNames } from "./mentions";

type MentionSession = { viewer: PublicationViewer; auth: { nodeWorldApi: URL } };
type NewMention = {
  body: string; actorId: string; eventId: string; targetId: string; kind: "mention_post" | "mention_comment";
  groupId: string | null; friendsOnly: boolean; alreadyAlerted?: (string | null)[];
};

export async function queueMentions(tx: Prisma.TransactionClient, event: NewMention) {
  const names = mentionNames(event.body);
  if (!names.size) return;
  const identities = await tx.nodeFriendsPublicIdentity.findMany({
    where: { OR: Array.from(names, name => ({ username: { equals: name, mode: "insensitive" } })) },
    select: { userId: true, username: true },
  });
  const distinct = new Map<string, string | null>();
  for (const { userId, username } of identities) {
    const name = username.toLowerCase();
    distinct.set(name, distinct.has(name) ? null : userId);
  }
  const excluded = new Set([event.actorId, ...(event.alreadyAlerted ?? [])]);
  const candidates = [...distinct].flatMap(([name, userId]) => userId && !excluded.has(userId) ? [{ name, userId }] : []);
  if (!candidates.length) return;
  const ids = candidates.map(row => row.userId);
  const [invites, disabled, group] = await Promise.all([
    tx.nodeFriendsBetaInvite.findMany({ where: { userId: { in: ids } }, select: { userId: true } }),
    tx.nodeFriendsNotificationPreference.findMany({
      where: { userId: { in: ids }, category: "comments", enabled: false }, select: { userId: true },
    }),
    event.groupId ? tx.nodeFriendsGroup.findFirst({
      where: { id: event.groupId }, select: { visibility: true, members: { where: { userId: { in: ids } }, select: { userId: true } } },
    }) : null,
  ]);
  const invited = new Set(invites.map(row => row.userId)), muted = new Set(disabled.map(row => row.userId));
  const members = group?.visibility === "PRIVATE" ? new Set(group.members.map(row => row.userId)) : null;
  const data = candidates.filter(row => invited.has(row.userId) && !muted.has(row.userId) && (!members || members.has(row.userId)))
    .map(row => ({
      id: randomUUID(), recipientId: row.userId, kind: event.kind, actorId: event.actorId, eventId: event.eventId,
      targetId: event.targetId, mentionName: row.name, mentionPending: true, mentionFriendsOnly: event.friendsOnly,
    }));
  if (data.length) await tx.nodeFriendsNotification.createMany({ data, skipDuplicates: true });
}

async function currentMentionBody(db: Pick<Prisma.TransactionClient, "nodeFriendsPublication" | "nodeFriendsPublicationComment">,
  alert: NodeFriendsNotification, post: AuthorizedPublication) {
  if (!alert.actorId || !alert.mentionName || (alert.mentionFriendsOnly && !canReadCommentCap("FRIENDS", post.access))) return false;
  if (alert.kind === "mention_comment") {
    const source = await db.nodeFriendsPublicationComment.findFirst({
      where: { id: alert.eventId, publicationId: post.id, authorId: alert.actorId, deletedAt: null, hiddenByReportId: null },
      select: { body: true, audienceCap: true, parentId: true },
    });
    if (!source || !canReadCommentCap(source.audienceCap, post.access) || !mentionNames(source.body).has(alert.mentionName)) return false;
    if (!source.parentId) return true;
    const parent = await db.nodeFriendsPublicationComment.findFirst({
      where: { id: source.parentId, publicationId: post.id, hiddenByReportId: null }, select: { audienceCap: true },
    });
    return Boolean(parent && canReadCommentCap(parent.audienceCap, post.access));
  }
  if (alert.kind !== "mention_post" || alert.eventId !== post.id) return false;
  const source = await db.nodeFriendsPublication.findFirst({
    where: { id: post.id, authorId: alert.actorId, hiddenByReportId: null, removedAt: null }, select: { body: true },
  });
  return Boolean(source?.body && mentionNames(source.body).has(alert.mentionName));
}

export async function mentionDestination(alert: NodeFriendsNotification, session: MentionSession,
  checkedPost?: AuthorizedPublication) {
  if (alert.mentionPending || alert.recipientId !== session.viewer.userId) return null;
  const db = getNodeFriendsDb()!;
  const post = checkedPost ?? await authorizedPublication(alert.targetId, session.viewer, session.auth.nodeWorldApi);
  return post && await currentMentionBody(db, alert, post)
    ? "/publications/" + post.id + (alert.kind === "mention_comment" ? "#commentaires" : "") : null;
}

export async function verifyPendingMentions({ viewer, auth }: MentionSession) {
  const db = getNodeFriendsDb();
  if (!db) return;
  // Traiter par petits lots ; avant ce contrôle aucune entrée n’est présentée à l’utilisateur.
  const pending = await db.nodeFriendsNotification.findMany({
    where: { recipientId: viewer.userId, mentionPending: true }, orderBy: [{ createdAt: "asc" }, { id: "asc" }], take: 8,
  });
  await Promise.all(pending.map(async alert => {
    const scope = { id: alert.id, recipientId: viewer.userId, mentionPending: true };
    let postCheckTemporary = false;
    const [post, actor] = await Promise.all([
      authorizedPublication(alert.targetId, viewer, auth.nodeWorldApi, () => { postCheckTemporary = true; }),
      alert.actorId ? nodeWorldVerifiedPublicationIdentity(auth.nodeWorldApi, viewer, alert.actorId) : null,
    ]);
    const actorDenied = !actor || actor.access === "blocked" || (actor.access === "unverified" && !actor.temporary);
    // Une panne ne lève aucun droit : garder l’entrée invisible et reprendre
    // à la prochaine activité. Un refus vérifié reste définitif pour cette entrée.
    if (!actorDenied && (postCheckTemporary || (post && actor?.temporary && actor.access === "unverified"))) return;
    if (!post || actorDenied || actor?.access === "unverified") {
      await db.nodeFriendsNotification.deleteMany({ where: scope });
      return;
    }
    await db.$transaction(async tx => {
      const current = await lockReadablePublication(tx, post, viewer.userId, true);
      const muted = await tx.nodeFriendsNotificationPreference.findUnique({
        where: { userId_category: { userId: viewer.userId, category: "comments" } }, select: { enabled: true },
      });
      if (!current || muted?.enabled === false || !await currentMentionBody(tx, alert, post)) {
        await tx.nodeFriendsNotification.deleteMany({ where: scope });
        return;
      }
      await tx.nodeFriendsNotification.updateMany({ where: scope, data: { mentionPending: false } });
    });
  }));
}
