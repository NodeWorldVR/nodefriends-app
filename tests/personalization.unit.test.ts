import { describe, expect, it } from "vitest";
import { meaningfulTopics, personalFeedOrder, preferenceTopics, readPersonalization } from "../app/feed/personalization";
import { shortViewThreshold } from "../app/feed/short-watch";

describe("première mise en avant", () => {
  const now = Date.UTC(2026, 11, 10);
  const items = [{ id: "new", body: "Randonnée, montagne" }, { id: "older", body: "#Cinéma sur la côte" },
    { id: "oldest", body: "Cinéma en plein air" }];
  const views = Array.from({ length: 10 }, (_, i) => ({
    id: `14a6dd50-6207-4755-843b-${String(i).padStart(12, "0")}`, viewedAt: now, topics: ["Cinéma"],
  }));
  it("n’active aucun choix par défaut", () => {
    expect(readPersonalization({ getItem: () => null }, views[0].id)).toEqual({ enabled: false, refine: false });
  });
  it("conserve l’ordre avant dix vues, puis favorise les sujets, à égalité dans l’ordre serveur", () => {
    expect(personalFeedOrder(items, ["Cinéma"], views.slice(0, 9), now)).toEqual(items);
    expect(personalFeedOrder(items, [], views, now)).toEqual([items[1], items[2], items[0]]);
    expect(preferenceTopics(["Montagne"], views)).toEqual(["montagne", "cinema"]);
  });
  it("n’inclut pas les mentions et liens dans les sujets envoyés au modèle", () => {
    expect(meaningfulTopics("@membre Bonjour https://exemple.test/sensible #Cinéma")).toEqual(["bonjour", "cinema"]);
  });
  it("compte trois secondes de lecture ou un Short plus court vu jusqu’à sa fin", () => {
    expect(shortViewThreshold(2.99, 5, false)).toBe(false);
    expect(shortViewThreshold(3, 5, false)).toBe(true);
    expect(shortViewThreshold(1.9, 2, false)).toBe(false);
    expect(shortViewThreshold(2, 2, true)).toBe(true);
    expect(shortViewThreshold(0.1, 2, true)).toBe(false);
  });
});
