export type GroupVisibility = "OPEN" | "PRIVATE";
export type GroupRole = "OWNER" | "MEMBER";
export const defaultGroupCover = "/groupes-assets/couverture-neutre.svg";
export const groupVisibilityLabels = { OPEN: "Ouvert", PRIVATE: "Privé" } as const;

export function parseGroupFields(form: FormData) {
  const name = form.get("name");
  const description = form.get("description");
  const visibility = form.get("visibility");
  if (typeof name !== "string" || !name.trim() || name.includes("\u0000") ||
      typeof description !== "string" || description.includes("\u0000") ||
      (visibility !== "OPEN" && visibility !== "PRIVATE")) return null;
  return { name: name.trim(), description: description.trim(), visibility } as const;
}

export function canReadGroupPosts(visibility: GroupVisibility, connected: boolean, role: GroupRole | null) {
  return connected && (visibility === "OPEN" || role !== null);
}

export function groupCoverUrl(id: string, hasCover: boolean) {
  return hasCover ? `/groupes/${id}/couverture` : defaultGroupCover;
}
