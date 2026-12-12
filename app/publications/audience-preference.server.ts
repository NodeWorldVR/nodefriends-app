import { getNodeFriendsDb } from "../sessions/prisma.server";
import { defaultPublicationAudience, type PublicationAudience } from "./audience";

export async function readDefaultAudience(userId: string): Promise<PublicationAudience> {
  const row = await getNodeFriendsDb()!.nodeFriendsAccountPreference.findUnique({
    where: { userId }, select: { defaultPublicationAudience: true },
  });
  return row?.defaultPublicationAudience ?? defaultPublicationAudience;
}

export async function saveDefaultAudience(userId: string, defaultPublicationAudience: PublicationAudience) {
  await getNodeFriendsDb()!.nodeFriendsAccountPreference.upsert({
    where: { userId }, create: { userId, defaultPublicationAudience }, update: { defaultPublicationAudience },
  });
}
