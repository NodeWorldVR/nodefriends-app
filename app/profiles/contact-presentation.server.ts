import { closedProfiles } from "../closure/repository.server";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import { publicProfileView } from "./public-profile";

/** Only look up display information for contacts already returned by the upstream service. */
export async function contactPresentation(ids: string[]) {
  const members = [...new Set(ids)];
  const db = getNodeFriendsDb();
  if (!db || !members.length) return {};
  const [accounts, details, closed] = await Promise.all([
    db.nodeFriendsPublicIdentity.findMany({ where: { userId: { in: members } }, select: { userId: true, username: true, avatarUrl: true } }),
    db.nodeFriendsProfileDetails.findMany({ where: { userId: { in: members } }, select: { userId: true, displayName: true } }),
    closedProfiles(members, db),
  ]);
  const names = new Map(details.map(row => [row.userId, row.displayName]));
  return Object.fromEntries(accounts.filter(row => !closed.has(row.userId))
    .map(row => [row.userId, publicProfileView(row, names.get(row.userId))]));
}
