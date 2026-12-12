import { enoughViewedContent, localHistoryKey, type ViewedContent } from "./local-history";

export const personalizationPath = "/parametres/fil";
export const localAiPath = "/parametres/intelligence-artificielle";
export const personalizationChange = "nodefriends:feed:personalization-change";
export type Personalization = { enabled: boolean; refine: boolean };
const off: Personalization = { enabled: false, refine: false };

export function readPersonalization(storage: Pick<Storage, "getItem">, account: string): Personalization {
  try {
    const key = localHistoryKey(account);
    const raw = key && storage.getItem(key + ":choices");
    const saved = raw && JSON.parse(raw);
    return { enabled: saved?.enabled === true, refine: saved?.refine === true };
  } catch { return off; }
}

export function storePersonalization(storage: Pick<Storage, "setItem">, account: string, value: Personalization) {
  const key = localHistoryKey(account);
  if (!key) return false;
  try { storage.setItem(key + ":choices", JSON.stringify(value)); return true; } catch { return false; }
}

export function contentTopics(value: string) {
  // Extract topic words, not publication text, links, or @mentions.
  const text = value.slice(0, 3200).replace(/(?:https?:\/\/|@)\S+/giu, "").normalize("NFD")
    .replace(/\p{M}/gu, "").toLowerCase();
  return [...new Set(text.match(/[\p{L}\p{N}]{3,30}/gu) ?? [])];
}

const common = new Set("avec cette dans des elle elles est été leur leurs lui les mais notre nous pas plus pour que qui son sont sur tes tous tout une vos vous suivant parce comme ici aux les moi".split(" "));

export function meaningfulTopics(text: string) {
  return contentTopics(text).filter(word => !common.has(word));
}

export function preferenceTopics(interests: readonly string[], history: readonly ViewedContent[]) {
  return [...new Set([...interests.flatMap(meaningfulTopics), ...history.flatMap(view => view.topics.flatMap(meaningfulTopics))])];
}

export function personalFeedOrder<T extends { id: string; body: string }>(
  eligible: readonly T[], interests: readonly string[], history: readonly ViewedContent[], now: number,
) {
  if (!enoughViewedContent(history, now)) return [...eligible];
  const topics = new Set(preferenceTopics(interests, history));
  return eligible.map((item, index) => ({ item, index,
    score: meaningfulTopics(item.body).filter(topic => topics.has(topic)).length,
  })).sort((a, b) => b.score - a.score || a.index - b.index).map(row => row.item);
}
