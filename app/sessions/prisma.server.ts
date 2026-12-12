import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.js";

export function createNodeFriendsDb(connectionString = process.env.NODEFRIENDS_DATABASE_URL) {
  if (!connectionString?.trim()) throw new Error("NODEFRIENDS_DATABASE_URL manquante.");
  // L’adaptateur transmet les horodatages Prisma sans décalage explicite.
  // Une session UTC évite de décaler les échéances si PostgreSQL change d’heure.
  const url = new URL(connectionString);
  const options = url.searchParams.get("options");
  url.searchParams.set("options", [options, "-c timezone=UTC"].filter(Boolean).join(" "));
  return new PrismaClient({ adapter: new PrismaPg({ connectionString: url.href }) });
}

let appDb: PrismaClient | undefined;
export function getNodeFriendsDb() {
  const url = process.env.NODEFRIENDS_DATABASE_URL?.trim();
  return url ? (appDb ??= createNodeFriendsDb(url)) : null;
}
