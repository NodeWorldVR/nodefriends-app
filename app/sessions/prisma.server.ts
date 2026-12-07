import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.js";

export function createNodeFriendsDb(connectionString = process.env.NODEFRIENDS_DATABASE_URL) {
  if (!connectionString?.trim()) throw new Error("NODEFRIENDS_DATABASE_URL manquante.");
  return new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
}
