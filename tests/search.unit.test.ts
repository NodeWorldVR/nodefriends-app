import { describe, expect, it } from "vitest";
import { foldSearch, searchExcerpt, searchHref, searchPage, searchTab } from "../app/search/search";

import { isTopicQuery, topicTokens } from "../app/search/topics";

describe("T-24 · recherche globale", () => {
  it("ignore casse et accents composés ou décomposés", () => {
    expect(foldSearch("CINÉMA ÉCÔLE")).toBe("cinema ecole");
    expect(foldSearch("e\u0301Te\u0301")).toBe("ete");
    expect(foldSearch("ÅNGSTRÖM")).toBe("angstrom");
  });
  it("conserve l’orthographe et les graphèmes dans l’extrait", () => {
    expect(searchExcerpt("🎬 le CINE\u0301MA italien", "cine")).toEqual({
      before: "🎬 le ", match: "CINE\u0301", after: "MA italien",
    });
    expect(searchExcerpt("a".repeat(90) + " Cinéma " + "b".repeat(90), "cine")?.before).toMatch(/^… /);
    expect(searchExcerpt("a".repeat(90) + " Cinéma " + "b".repeat(90), "cine")?.after).toMatch(/ …$/);
  });
  it("refuse un terme vide ou absent et borne un extrait très long", () => {
    expect(searchExcerpt("Médias", "")).toBeNull();
    expect(searchExcerpt("Médias", "films")).toBeNull();
    const excerpt = searchExcerpt("x".repeat(500), "x".repeat(500));
    expect(excerpt?.match).toHaveLength(72);
    expect(excerpt?.after.endsWith("…")).toBe(true);
  });
  it("sépare la saisie et les paramètres internes", () => {
    const href = searchHref("Ciné & q=z", "publications", 2);
    expect(href).toBe("/recherche?q=Cin%C3%A9+%26+q%3Dz&onglet=publications&page=2");
    expect(searchTab("../groupes")).toBe("membres");
    for (const invalid of ["1.5", "-2", "0", "1e9", "9999999999999999", null]) expect(searchPage(invalid)).toBe(1);
    expect(searchPage("2")).toBe(2);
  });
});

describe("T-40.03 · recherche par mot-dièse", () => {
  it("distingue les mots-dièse des fragments d’URL, mots et doublons de dièse", () => {
    const body = "🎬 (#Cine\u0301ma), #Cinema2 https://exemple.fr/#Cinema abc#Cinema ##Cinema #日本";
    expect(Array.from(topicTokens(body), ({ label }) => label)).toEqual(["#Cine\u0301ma", "#Cinema2", "#日本"]);
    expect(isTopicQuery("#Cine\u0301ma")).toBe(true);
    for (const query of ["#", "##Cinema", "#Cinema dehors", "Cinema", "#a/b"]) expect(isTopicQuery(query)).toBe(false);
  });

  it("surligne la première occurrence exacte et préserve le texte original", () => {
    expect(searchExcerpt("#CinemaClub 🎬 #CINE\u0301MA !", "#cinema", true)).toEqual({
      before: "#CinemaClub 🎬 ", match: "#CINE\u0301MA", after: " !",
    });
    expect(searchExcerpt("#CinemaClub ou Cinema", "#cinema", true)).toBeNull();
    expect(searchExcerpt("https://exemple.fr/#Cinema", "#cinema", true)).toBeNull();
    expect(searchHref("#Ciné", "publications", 2)).toBe("/recherche?q=%23Cin%C3%A9&onglet=publications&page=2");
  });
});
