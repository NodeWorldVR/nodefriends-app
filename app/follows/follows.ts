import { publicationId as uuid } from "../publications/audience";

export const followsPath = "/amis/abonnements";
export const followActions = {
  request: "Demander à suivre",
  accept: "Accepter l’abonnement",
  reject: "Refuser la demande d’abonnement",
  cancel: "Annuler la demande d’abonnement",
  unfollow: "Se désabonner",
  remove: "Retirer cet abonné",
} as const;
export type FollowAction = keyof typeof followActions;

export function parseFollowAction(form: FormData) {
  const operation = form.get("intent"), id = form.get("id");
  if (typeof operation !== "string" || !Object.hasOwn(followActions, operation) || typeof id !== "string" || !uuid.test(id)) return null;
  return { operation: operation as FollowAction, id: id.toLowerCase() };
}

export function sharedBlockUpdate(message: unknown) {
  if (typeof message !== "string" || message.length > 200_000) return false;
  try { return JSON.parse(message)?.type === "blocks.updated"; }
  catch { return false; }
}
