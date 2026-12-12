import { describe, expect, it } from "vitest";
import { clearLocalHistory, enoughViewedContent, historyRetentionMs, localHistoryKey, readLocalHistory, storeViewedContent } from "../app/feed/local-history";

const now = Date.UTC(2026, 11, 10), account = "14a6dd50-6207-4755-843b-46d2080ed030", other = "62436b47-be49-480a-b26f-065e06671ddc";
const id = (n: number) => `14a6dd50-6207-4755-843b-${String(n).padStart(12, "0")}`;
const view = (n: number, viewedAt = now) => ({ id: id(n), viewedAt, topics: ["Cinéma"] });
const makeStorage = () => {
  const data = new Map<string, string>();
  return { getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, val: string) => { data.set(key, val); }, removeItem: (key: string) => { data.delete(key); } };
};

describe("historique local de mise en avant", () => {
  it("filtre à 30 jours et ne compte que 10 contenus distincts", () => {
    const nine = Array.from({ length: 9 }, (_, i) => view(i));
    expect(enoughViewedContent([...nine, view(0), view(9, now - historyRetentionMs)], now)).toBe(false);
    expect(enoughViewedContent([...nine, view(9, now - historyRetentionMs + 1)], now)).toBe(true);
    expect(enoughViewedContent([...nine, view(9, now + 1)], now)).toBe(false);
  });

  it("isole les comptes, renouvelle la dernière consultation et purge l’expiration", () => {
    const storage = makeStorage();
    storeViewedContent(storage, account, view(0, now - 5), now);
    storeViewedContent(storage, account, view(0), now);
    expect(readLocalHistory(storage, account, now)).toEqual([view(0)]);
    expect(readLocalHistory(storage, other, now)).toEqual([]);
    expect(readLocalHistory(storage, account, now + historyRetentionMs)).toEqual([]);
    expect(storage.getItem(localHistoryKey(account)!)).toBeNull();
    storeViewedContent(storage, account, view(1), now);
    clearLocalHistory(storage, account);
    expect(readLocalHistory(storage, account, now)).toEqual([]);
  });

  it("laisse le fil utilisable quand le stockage est illisible ou désactivé", () => {
    const storage = makeStorage();
    storage.setItem(localHistoryKey(account)!, "json cassé");
    expect(readLocalHistory(storage, account, now)).toEqual([]);
    const broken = { ...storage, getItem: () => { throw Error("non autorisé"); }, setItem: () => { throw Error("non autorisé"); } };
    expect(readLocalHistory(broken, account, now)).toEqual([]);
    expect(storeViewedContent(broken, account, view(0), now)).toBe(false);
  });
});
