import type { FriendsAction } from "../friends/nodeworld-friends.server";
import type { ViewerAccess } from "../publications/audience";

export type ProfileRelation = {
  access: ViewerAccess; username?: string; requestState?: "outgoing" | "incoming"; requestId?: string;
};
export type RelationshipStatus = "friend" | "send" | "local" | "outgoing" | "incoming" | "unavailable";

export function relationshipStatus(relation: ProfileRelation, pendingLocal: boolean): RelationshipStatus {
  if (relation.access === "friend") return "friend";
  if (relation.access !== "other") return "unavailable";
  if (relation.requestState === "incoming") return "incoming";
  if (relation.requestState === "outgoing") return "outgoing";
  if (pendingLocal) return "local";
  return relation.username ? "send" : "unavailable";
}

export function relationshipIntent(relation: ProfileRelation, pendingLocal: boolean, value: unknown): FriendsAction | null {
  const status = relationshipStatus(relation, pendingLocal);
  if (status === "send" && value === "send" && relation.username) return { kind: "send", username: relation.username };
  if (status === "incoming" && relation.requestId && (value === "accept" || value === "reject"))
    return { kind: value, id: relation.requestId };
  return null;
}
