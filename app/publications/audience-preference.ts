import type { PublicationAudience } from "./audience";

export function defaultAudienceInput(form: FormData): PublicationAudience | null {
  const values = form.getAll("defaultAudience");
  if (values.length !== 1) return null;
  const [value] = values;
  return value === "FRIENDS" || value === "PUBLIC" ? value : null;
}
