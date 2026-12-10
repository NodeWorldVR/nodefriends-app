import { publicationId } from "../publications/audience";

export const feedUpdatesPath = "/fil/nouvelles-publications";
export const feedPageSize = 30;
export type UpdateMode = "classique" | "galerie";

export function parseFeedUpdateQuery(params: URLSearchParams) {
  const mode = params.get("mode");
  const marker = params.get("depuis");
  const exclude = params.getAll("affichee");
  if ((mode !== "classique" && mode !== "galerie") || !marker || !/^\d{13}$/.test(marker) ||
      exclude.length > feedPageSize || exclude.some(id => !publicationId.test(id))) return null;
  return { mode, since: new Date(Number(marker)), exclude: [...new Set(exclude)] } as const;
}

export function feedUpdateHref(mode: UpdateMode, since: number, ids: readonly string[]) {
  const params = new URLSearchParams({ mode, depuis: String(since) });
  for (const id of ids) params.append("affichee", id);
  return feedUpdatesPath + "?" + params;
}
