import { runModerationMaintenance } from "./appeals.server";
import { getNodeFriendsDb } from "../sessions/prisma.server";

let timer: ReturnType<typeof setInterval> | undefined;
export function startModerationMaintenance() {
  if (timer || process.env.NODE_ENV !== "production") return;
  const db = getNodeFriendsDb();
  if (!db) return;
  let running = false;
  async function run() {
    if (!db || running) return;
    running = true;
    try { await runModerationMaintenance(db); }
    catch { console.warn("Maintenance de modération NodeFriends indisponible ; nouvel essai prévu."); }
    finally { running = false; }
  }
  timer = setInterval(() => void run(), 60_000);
  timer.unref();
  void run();
}
