import { getNodeFriendsDb } from "../sessions/prisma.server";
import { normalizeAppearance, type Appearance } from "./preferences";

export async function readAppearance(userId: string) {
  const row = await getNodeFriendsDb()!.nodeFriendsAccountPreference.findUnique({
    where: { userId },
    select: { appearanceTheme: true, appearanceText: true, appearanceDensity: true, appearanceReduceMotion: true },
  });
  return normalizeAppearance(row);
}

export async function saveAppearance(userId: string, appearance: Appearance) {
  await getNodeFriendsDb()!.nodeFriendsAccountPreference.upsert({
    where: { userId }, update: appearance, create: { userId, ...appearance },
  });
}
