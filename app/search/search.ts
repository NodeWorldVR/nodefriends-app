import { topicTokens } from "./topics";

export const searchPath = "/recherche";
export const searchTabs = { membres: "Membres", groupes: "Groupes", publications: "Publications" } as const;
export type SearchTab = keyof typeof searchTabs;
export const resultPageSize = 20;
export const combiningDiacritics = "[\u0300-\u036f\u1ab0-\u1aff\u1dc0-\u1dff\u20d0-\u20ff\ufe20-\ufe2f]";
const diacritics = new RegExp(combiningDiacritics, "gu");
const graphemes = new Intl.Segmenter("fr", { granularity: "grapheme" });

export function foldSearch(value: string) {
  return value.normalize("NFD").replace(diacritics, "").toLowerCase();
}

export function searchTab(value: string | null): SearchTab {
  return value === "groupes" || value === "publications" ? value : "membres";
}
export function searchPage(value: string | null) {
  const page = Number(value);
  return value && /^[1-9]\d*$/.test(value) && Number.isSafeInteger(page) && Number.isSafeInteger(page * resultPageSize) ? page : 1;
}
export function searchHref(query: string, tab: SearchTab, page = 1) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (tab !== "membres") params.set("onglet", tab);
  if (page > 1) params.set("page", String(page));
  return searchPath + (params.size ? "?" + params : "");
}

export function searchExcerpt(body: string, needle: string, exactTopic = false) {
  const chars = Array.from(graphemes.segment(body), ({ segment }) => ({ segment, folded: foldSearch(segment) }));
  const normalized = chars.map(char => char.folded).join("");
  const token = exactTopic ? Array.from(topicTokens(body)).find(({ label }) => foldSearch(label) === needle) : undefined;
  const start = exactTopic ? token?.index ?? -1 : needle ? normalized.indexOf(needle) : -1;
  const length = token?.label.length ?? needle.length;
  if (start < 0) return null;
  let index = 0, first = -1, last = 0;
  for (let i = 0; i < chars.length; i++) {
    index += (exactTopic ? chars[i].segment : chars[i].folded).length;
    if (first < 0 && index > start) first = i;
    if (index >= start + length) { last = i + 1; break; }
  }
  const left = Math.max(0, first - 50);
  // Même une recherche très longue ne transforme pas l’extrait en copie du post.
  last = Math.min(last, first + 72);
  const right = Math.min(chars.length, last + 65, left + 180);
  const take = (a: number, b: number) => chars.slice(a, b).map(char => char.segment).join("");
  return {
    before: (left ? "… " : "") + take(left, first),
    match: take(first, last),
    after: take(last, right) + (right < chars.length ? " …" : ""),
  };
}
