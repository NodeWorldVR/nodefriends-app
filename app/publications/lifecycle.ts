import { canReadPersonalPublication, type PublicationAudience, type ViewerAccess } from "./audience";

export const publicationTrashPath = "/publications/corbeille";
export const publicationEditHref = (id: string) => "/publications/" + id + "/modifier";
export const publicationRemoveHref = (id: string) => "/publications/" + id + "/retirer";
export const restorationWindowMs = 30 * 24 * 60 * 60 * 1_000;

export function isRestorable(removedAt: Date | null, now: Date) {
  return removedAt !== null && removedAt <= now && now.getTime() < removedAt.getTime() + restorationWindowMs;
}

export function canReadCommentCap(cap: PublicationAudience, access: ViewerAccess) {
  return canReadPersonalPublication(cap, access);
}

export function newCommentCap(audience: PublicationAudience, inGroup: boolean, parent?: PublicationAudience): PublicationAudience {
  if (inGroup) return "PUBLIC"; // Les droits du groupe protègent la discussion entière.
  return audience === "FRIENDS" || parent === "FRIENDS" ? "FRIENDS" : "PUBLIC";
}
