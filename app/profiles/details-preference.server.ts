import { getNodeFriendsDb } from "../sessions/prisma.server";

export async function readHideProfileDetails(userId: string): Promise<boolean> {
  const row = await getNodeFriendsDb()!.nodeFriendsAccountPreference.findUnique({
    where: { userId }, select: { hideProfileDetails: true },
  });
  return row?.hideProfileDetails ?? false;
}

export async function saveHideProfileDetails(userId: string, hideProfileDetails: boolean) {
  await getNodeFriendsDb()!.nodeFriendsAccountPreference.upsert({
    where: { userId }, create: { userId, hideProfileDetails }, update: { hideProfileDetails },
  });
}

// null signifie que la permission ne peut pas être vérifiée : ne rien divulguer.
export const verifiedHideProfileDetails = (userId: string) => readHideProfileDetails(userId).catch(() => null);
