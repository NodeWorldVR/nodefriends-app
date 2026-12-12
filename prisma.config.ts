import { defineConfig } from "prisma/config";
// Prisma n'a aucune URL de repli ; définir exclusivement la base de NodeFriends.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: process.env.NODEFRIENDS_DATABASE_URL },
});
