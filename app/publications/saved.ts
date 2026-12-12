import { canReadPersonalPublication, type PublicationAudience, type ViewerAccess } from "./audience";

export function parseSaveChoice(value: unknown): boolean | undefined {
  return value === "save" ? true : value === "remove" ? false : undefined;
}

export function canSeeSavedPublication(owner: string, viewer: string | null, audience: PublicationAudience, access: ViewerAccess) {
  return Boolean(viewer && viewer === owner && access !== "guest" && canReadPersonalPublication(audience, access));
}
