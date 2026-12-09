import { canReadPersonalPublication, type PublicationAudience, type ViewerAccess } from "./audience";

export const commentPolicies = [
  { id: "CLOSED", label: "Personne" },
  { id: "FRIENDS", label: "Mes amis" },
  { id: "MEMBERS", label: "Membres connectés autorisés à voir la publication" },
] as const;
export type CommentPolicy = typeof commentPolicies[number]["id"];

export function parseCommentPolicy(value: unknown) {
  return commentPolicies.find(policy => policy.id === value)?.id;
}

export function canWriteComment(policy: CommentPolicy, audience: PublicationAudience, viewer: ViewerAccess, groupMember?: boolean) {
  if (groupMember !== undefined) {
    return groupMember && viewer !== "guest" && viewer !== "blocked" && viewer !== "unverified" &&
      (policy === "MEMBERS" || policy === "FRIENDS" && viewer === "friend");
  }
  if (viewer === "guest" || !canReadPersonalPublication(audience, viewer)) return false;
  return policy === "MEMBERS" || (policy === "FRIENDS" && viewer === "friend");
}

export function parseCommentBody(value: unknown) {
  if (typeof value !== "string") return null;
  const body = value.trim();
  return body && !body.includes("\u0000") ? body : null;
}

export function canReplyToComment(comment: { parentId: string | null; deletedAt: Date | null }) {
  return comment.parentId === null && comment.deletedAt === null;
}

export function parseCommentLike(value: unknown): boolean | undefined {
  return value === "like" ? true : value === "unlike" ? false : undefined;
}

export function canLikeComment(audience: PublicationAudience, viewer: ViewerAccess, removed: boolean) {
  return !removed && viewer !== "guest" && canReadPersonalPublication(audience, viewer);
}
