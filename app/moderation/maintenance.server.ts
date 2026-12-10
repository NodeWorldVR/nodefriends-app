import { pruneModerationAudit } from "./audit.server";
import { purgeExpiredActionUsage } from "../abuse/limits.server";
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
    try {
      const tasks = await Promise.allSettled([runModerationMaintenance(db), purgeExpiredActionUsage(db), pruneModerationAudit(db)]);
      if (tasks.some(task => task.status === "rejected")) console.warn("Maintenance NodeFriends incomplète ; nouvel essai prévu.");
    }
    finally { running = false; }
  }
  timer = setInterval(() => void run(), 60_000);
  timer.unref();
  void run();
}
