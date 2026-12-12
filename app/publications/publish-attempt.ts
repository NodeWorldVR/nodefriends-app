import { publicationId } from "./audience";

export const publicationCreatePath = "/publications/creer";
export const publicationSendPath = "/publications/envoi";
export const publicationSubmissionField = "publicationSubmission";
export const publicationResponseHeader = "X-NodeFriends-Publication";
export const publicationResponseMode = "result";

export function publicationSubmission(form: FormData) {
  const values = form.getAll(publicationSubmissionField);
  if (!values.length) return undefined;
  const [value] = values;
  return values.length === 1 && typeof value === "string" && publicationId.test(value) ? value.toLowerCase() : null;
}

export function publicationDestination(value: unknown) {
  if (!value || typeof value !== "object" || !("publishedId" in value) ||
      typeof value.publishedId !== "string" || !publicationId.test(value.publishedId)) return null;
  return "/publications/" + value.publishedId.toLowerCase();
}
