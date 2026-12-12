import { getNodeFriendsDb } from "../sessions/prisma.server";
import { shortsAutoplayDefault } from "./shorts";

function database() {
  const db = getNodeFriendsDb();
  if (!db) throw new Response("Préférences indisponibles.", { status: 503 });
  return db;
}

export async function readShortsAutoplay(userId: string) {
  const preference = await database().nodeFriendsAccountPreference.findUnique({ where: { userId } });
  return preference?.shortsAutoplay ?? shortsAutoplayDefault;
}

export async function saveShortsAutoplay(userId: string, shortsAutoplay: boolean) {
  await database().nodeFriendsAccountPreference.upsert({
    where: { userId }, create: { userId, shortsAutoplay }, update: { shortsAutoplay },
  });
}
