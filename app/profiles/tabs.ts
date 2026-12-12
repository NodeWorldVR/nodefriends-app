import { ownProfilePath } from "./own-profile";

export const profileSections = [
  { id: "publications", label: "Publications" },
  { id: "medias", label: "Médias" },
  { id: "a-propos", label: "À propos" },
] as const;
export type ProfileSection = typeof profileSections[number]["id"];

export function resolveProfileSection(value: string | null): ProfileSection {
  return value === "medias" || value === "a-propos" ? value : "publications";
}

export function profileSectionHref(section: ProfileSection, before?: string) {
  const params = new URLSearchParams();
  if (section !== "publications") params.set("onglet", section);
  if (before && section !== "a-propos") params.set("avant", before);
  return params.size ? ownProfilePath + "?" + params.toString() : ownProfilePath;
}
