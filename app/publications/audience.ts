export type PublicationAudience = "FRIENDS" | "PUBLIC";
export const defaultPublicationAudience: PublicationAudience = "FRIENDS";
export const audienceLabels = { FRIENDS: "Amis", PUBLIC: "Public" } as const;

export type ViewerAccess = "author" | "friend" | "other" | "guest" | "blocked" | "unverified";

export const publicationId = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;

export function canReadPersonalPublication(audience: PublicationAudience, viewer: ViewerAccess) {
  switch (viewer) {
    case "author":
    case "friend":
      return true;
    case "guest":
    case "other":
      return audience === "PUBLIC";
    case "blocked":
    case "unverified":
      return false;
  }
}

export function publicationInput(form: FormData) {
  const body = form.get("body");
  const audience = form.get("audience");
  if (typeof body !== "string" || body.trim() === "" || (audience !== "FRIENDS" && audience !== "PUBLIC")) return null;
  return { body, audience } as const;
}
